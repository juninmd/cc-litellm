import type { Failure, ProxyInfo, Snapshot } from '../types'
import { hasMoreRows, historyDays, parseUsage, usageQuery } from './activity'
import type { Credentials } from './credentials'
import { hostOf } from './credentials'
import { classify, describeError, failure, looksLikeLiteLLM } from './failures'
import { maskKey, redact, truncate, withoutCredentials } from './format'
import type { Json } from './json'
import { isObject, parse, scrub } from './json'
import {
  parseHealth,
  parseKey,
  parseMember,
  parseModelNames,
  parseModelPrices,
  parseModels,
  parseTeam,
  parseUser,
  parseUserRole,
} from './parsers'

/** What the proxy answered, and how long it took when the caller timed it. */
export type Reply = { status: number; text: string; ms?: number }
export type Http = (url: string, headers: Record<string, string>) => Promise<Reply>

export type Fetched =
  | { ok: true; snapshot: Snapshot; root: string }
  | { ok: false; failure: Failure }

export type FetchRequest = {
  credentials: Credentials
  http: Http
  now: number
  pinnedRoot: string | null
  wantRelated: boolean
  wantUsage: boolean
  refreshSlow: boolean
  previous: Snapshot | null
}

// What describeError says of an answer that was slow or dropped on one path, which another path may not share.
const PATH_MAY_HANG = [/^no answer within /, /^connection reset$/]
const DENIED = 'not readable with this key'

/** An optional read the proxy refused to this key (401 or 403): a fact about the key, not a failure of the proxy. */
class Denied extends Error {
  constructor(
    readonly path: string,
    readonly status: number,
  ) {
    super(`${path} answered ${status}`)
  }
}

const deniedNote = (label: string, denied: Denied): string => `${label} ${DENIED} (${denied.path} answered ${denied.status})`

const PARTIAL_USAGE = 'usage history is partial: the proxy has more rows than one page holds'

/** What the proxy says of itself is its own words: the key is never in them, and they stay short. */
const unkeyed = (info: ProxyInfo | null, key: string): ProxyInfo | null =>
  info && {
    version: info.version === null ? null : truncate(redact(info.version, [key]), 40),
    db: info.db === null ? null : truncate(redact(info.db, [key]), 40),
  }

export const fetchSnapshot = async (request: FetchRequest): Promise<Fetched> => {
  const { credentials, http, now, pinnedRoot } = request
  const { key, headers } = credentials
  const notes: string[] = []
  const roots =
    pinnedRoot !== null && credentials.roots.includes(pinnedRoot)
      ? [pinnedRoot, ...credentials.roots.filter(root => root !== pinnedRoot)]
      : credentials.roots
  const mismatches: Failure[] = []
  let found: { root: string; body: Json; info: Json; ms: number | null } | null = null
  let rejected: Failure | null = null

  for (const root of roots) {
    let reply: Reply

    try {
      reply = await http(`${root}/key/info`, headers)
    } catch (error) {
      const said = describeError(error, key)

      mismatches.push(
        failure('network', `Could not reach ${hostOf(root)}: ${said}`, now, {
          hint: 'Check that the proxy is running and that ANTHROPIC_BASE_URL points at it.',
        }),
      )
      // Every candidate root is on the same host, so an error that is not a slow or dropped answer fails them all. A
      // timeout or a reset on a pass-through route says nothing of the proxy root: the next candidate is still tried.
      if (!PATH_MAY_HANG.some(pattern => pattern.test(said))) {
        break
      }
      continue
    }
    const json = parse(reply.text)

    if (reply.status === 200 && isObject(json) && isObject(json.info)) {
      // A reading that took no time at all is a clock that did not move, not a proxy that answered at once.
      found = { root, body: json, info: json.info, ms: reply.ms !== undefined && reply.ms > 0 ? reply.ms : null }
      break
    }
    if (looksLikeLiteLLM(reply.status, json)) {
      rejected = classify(reply.status, json, reply.text, key, now)
      break
    }
    const isGateway = reply.status >= 500 || reply.status === 408 || root === pinnedRoot

    mismatches.push(
      isGateway
        ? failure('http', `The proxy answered ${reply.status} to /key/info.`, now, { status: reply.status })
        : failure(
            'not-litellm',
            `${hostOf(root)} answered ${reply.status} to /key/info and does not look like a LiteLLM proxy.`,
            now,
            {
              status: reply.status,
              hint: 'If LiteLLM sits behind a path prefix, set litellm_url to the proxy root.',
            },
          ),
    )
  }

  if (!found) {
    return {
      ok: false,
      failure:
        rejected ??
        mismatches.find(item => item.kind !== 'network') ??
        mismatches[0] ??
        failure('network', 'No LiteLLM endpoint answered.', now),
    }
  }
  const { root, body, info, ms } = found
  const keyInfo = parseKey(body, info, now)
  const get = async (path: string, isOptional = false): Promise<unknown> => {
    const reply = await http(`${root}${path}`, headers)

    if (isOptional && reply.status === 404) {
      return null
    }
    if (isOptional && (reply.status === 401 || reply.status === 403)) {
      throw new Denied(path.split('?')[0] ?? path, reply.status)
    }
    if (reply.status !== 200) {
      throw new Error(`${path.split('?')[0]} answered ${reply.status}`)
    }

    return parse(reply.text)
  }
  // A read that fails is undefined, to tell it from one that found nothing: the last good answer stands in for it.
  const attempt = async <T>(label: string, run: () => Promise<T>): Promise<T | undefined> => {
    try {
      return await run()
    } catch (error) {
      notes.push(error instanceof Denied ? deniedNote(label, error) : `${label} unavailable: ${describeError(error, key)}`)

      return undefined
    }
  }
  // A read this key may not make is asked again with the slow reads only, not on every tick: the answer will not change.
  const unlessDenied = <T,>(label: string, run: () => Promise<T>): Promise<T | undefined> => {
    const before = refreshSlow ? undefined : previous?.notes.find(note => note.startsWith(`${label} ${DENIED}`))

    if (before !== undefined) {
      notes.push(before)

      return Promise.resolve(undefined)
    }

    return attempt(label, run)
  }
  // What the proxy says of itself is a courtesy: when it will not say, nothing is worth a note.
  const quiet = async <T>(run: () => Promise<T>): Promise<T | undefined> => {
    try {
      return await run()
    } catch {
      return undefined
    }
  }
  const days = historyDays(now)
  const { previous, refreshSlow, wantRelated } = request
  const wantUsage = request.wantUsage && keyInfo.userId !== null
  const [userBody, teamBody, models, usage, priceBody, proxy] = await Promise.all([
    wantRelated && keyInfo.userId
      ? unlessDenied('user budget', () => get(`/user/info?user_id=${encodeURIComponent(keyInfo.userId ?? '')}`, true))
      : Promise.resolve(null),
    wantRelated && keyInfo.teamId
      ? unlessDenied('team budget', () => get(`/team/info?team_id=${encodeURIComponent(keyInfo.teamId ?? '')}&key_limit=1`, true))
      : Promise.resolve(null),
    refreshSlow
      ? attempt('model list', async () => parseModels(await get('/v1/models')))
      : Promise.resolve(previous?.models ?? null),
    !wantUsage
      ? Promise.resolve(null)
      : refreshSlow
        ? attempt('usage history', async () => {
            const body = await get(`/user/daily/activity?${usageQuery(keyInfo, days)}`)

            if (hasMoreRows(body)) {
              notes.push(PARTIAL_USAGE)
            }

            return parseUsage(body, days)
          })
        : Promise.resolve(previous?.usage ?? null),
    refreshSlow ? attempt('model prices', () => get('/model_group/info', true)) : Promise.resolve(null),
    refreshSlow ? quiet(async () => unkeyed(parseHealth(await get('/health/readiness')), key)) : Promise.resolve(previous?.proxy ?? null),
  ])

  // LiteLLM 1.114 lists no model to a personal key whose user has no record, though the key may call them all:
  // /model/info still lists the deployments, so the names and the prices come from there.
  const isUnlisted = refreshSlow && models?.length === 0 && keyInfo.models.length === 0 && keyInfo.teamId === null
  const deployments = isUnlisted ? await quiet(() => get('/model/info', true)) : undefined
  const deployed = parseModelNames(deployments)
  const listed = deployed !== null && deployed.length > 0 ? deployed : models
  const priced = listed === deployed ? deployments : priceBody

  // the fast ticks reuse the last usage, partial or not, so they keep saying so
  if (wantUsage && !refreshSlow && previous?.notes.includes(PARTIAL_USAGE)) {
    notes.push(PARTIAL_USAGE)
  }
  // A read that failed leaves what the last good one held (for this key's user and team), and a note.
  const sameUser = previous !== null && previous.key.userId === keyInfo.userId
  const sameTeam = previous !== null && previous.key.teamId === keyInfo.teamId
  const kept = <T,>(read: T | undefined, before: T | null | undefined): T | null => (read === undefined ? (before ?? null) : read)

  return {
    ok: true,
    root,
    // What the proxy sent is drawn as it came, so it goes out clean: a control character in it would close the pane.
    snapshot: scrub({
      fetchedAt: now,
      host: credentials.host,
      root: withoutCredentials(root),
      keySource: credentials.keySource,
      keyHint: maskKey(key),
      key: keyInfo,
      user: userBody === undefined ? (sameUser ? (previous?.user ?? null) : null) : parseUser(userBody),
      userRole: userBody === undefined ? (sameUser ? (previous?.userRole ?? null) : null) : parseUserRole(userBody),
      team: teamBody === undefined ? (sameTeam ? (previous?.team ?? null) : null) : parseTeam(teamBody),
      member: teamBody === undefined ? (sameTeam ? (previous?.member ?? null) : null) : parseMember(teamBody, keyInfo),
      models: kept(listed, previous?.models),
      prices: refreshSlow
        ? priced === undefined
          ? (previous?.prices ?? null)
          : parseModelPrices(priced, kept(listed, previous?.models))
        : (previous?.prices ?? null),
      usage: kept(usage, previous?.usage),
      proxy: kept(proxy, previous?.proxy),
      latencyMs: ms,
      session: null,
      notes,
    }),
  }
}
