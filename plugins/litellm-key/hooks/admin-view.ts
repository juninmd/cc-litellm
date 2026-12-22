import type { AdminAttention, AdminView } from '../types'
import type { Admin, KeyRow } from './admin'
import { fail, listKeys, ok, request } from './admin'
import type { Outcome } from './args'
import { isObject, num, str } from './json'
import { parseModelNames } from './parsers'

const TOP = 6
// A page of /key/list holds 100 keys at most; past this many pages the rest is left out, and a note says so.
const PAGE = 100
const MAX_PAGES = 10
const DAY_MS = 86_400_000
// A key this close to its cap, or this close to expiring, will stop someone soon.
const NEAR_SHARE = 0.8
const EXPIRING_MS = 7 * DAY_MS
const RANK: Record<AdminAttention['reason'], number> = { spent: 0, near: 1, expiring: 2 }

// A $0 cap is spent up from the start, as the banner and the status line read it.
const shareOf = (row: Pick<KeyRow, 'spend' | 'limit'>): number | null =>
  row.limit === null ? null : row.limit > 0 ? row.spend / row.limit : 1

/**
 * The keys that will stop someone soon, whatever they spent: a key at 98% of a $5 cap is never among the biggest
 * spenders. A key an admin blocked is left out (that stop was chosen), and so is one that expired already.
 */
export const needsAttention = (rows: readonly KeyRow[], now: number): AdminAttention[] =>
  rows
    .flatMap(row => {
      if (row.isBlocked || (row.expiresAt !== null && row.expiresAt <= now)) {
        return []
      }
      const share = shareOf(row)
      const reason: AdminAttention['reason'] | null =
        share !== null && share >= 1
          ? 'spent'
          : share !== null && share >= NEAR_SHARE
            ? 'near'
            : row.expiresAt !== null && row.expiresAt - now <= EXPIRING_MS
              ? 'expiring'
              : null

      return reason === null
        ? []
        : [{ alias: row.alias, hash: row.hash, spend: row.spend, limit: row.limit, expiresAt: row.expiresAt, reason }]
    })
    .sort(
      (a, b) =>
        RANK[a.reason] - RANK[b.reason] ||
        (shareOf(b) ?? 0) - (shareOf(a) ?? 0) ||
        (a.expiresAt ?? Infinity) - (b.expiresAt ?? Infinity),
    )
    .slice(0, TOP)

const listOf = (value: unknown, field: string): unknown[] =>
  Array.isArray(value) ? value : isObject(value) && Array.isArray(value[field]) ? value[field] : []

/** The teams, biggest spender first. Accepts a bare list or `{ teams: [...] }`. */
export const parseTeams = (value: unknown): AdminView['teams'] =>
  listOf(value, 'teams')
    .flatMap(item => {
      if (!isObject(item)) {
        return []
      }
      const id = str(item.team_id)
      const table = isObject(item.litellm_budget_table) ? item.litellm_budget_table : null

      return id === null ? [] : [{ id, alias: str(item.team_alias), spend: num(item.spend) ?? 0, limit: num(item.max_budget) ?? num(table?.max_budget) }]
    })
    .sort((a, b) => b.spend - a.spend)
    .slice(0, TOP)

/** What each model spent across the proxy: `/global/spend/models` answers a list of `{ model, total_spend }`. */
export const parseModelSpend = (value: unknown): AdminView['models'] =>
  listOf(value, 'models')
    .flatMap(item => {
      const model = isObject(item) ? str(item.model) : null

      return isObject(item) && model !== null ? [{ model, spend: num(item.total_spend) ?? num(item.spend) ?? 0 }] : []
    })
    .sort((a, b) => b.spend - a.spend)
    .slice(0, TOP)

/** Every key, the ones that spent most first, and what is missing: a key near its cap is seldom on the first page. */
const allKeys = async (admin: Admin): Promise<Outcome<{ rows: KeyRow[]; total: number; notes: string[] }>> => {
  const first = await listKeys(admin, { size: PAGE, sort: 'spend' })

  if (!first.ok) {
    return first
  }
  const { rows, total } = first.value
  const pages = rows.length < PAGE ? 1 : Math.min(MAX_PAGES, Math.ceil(total / PAGE))
  const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, at) => listKeys(admin, { size: PAGE, sort: 'spend', page: at + 2 })))
  // A key that moved between two pages while they were read shows once.
  const found = [...new Map([...rows, ...rest.flatMap(page => (page.ok ? page.value.rows : []))].map(row => [row.hash, row])).values()]

  return ok({ rows: found, total, notes: found.length < total ? [`keys: only ${found.length} of ${total} were read`] : [] })
}

/**
 * What an admin sees at a glance: the keys that spent most, the teams, the models and how many are configured. The key
 * list is what proves the token is an admin's; the rest is optional, and a miss becomes a note, not a failure.
 */
export const readAdminView = async (admin: Admin, now: number): Promise<Outcome<AdminView>> => {
  const [keys, teams, models, info] = await Promise.all([
    allKeys(admin),
    request(admin, 'GET', '/team/list'),
    request(admin, 'GET', '/global/spend/models?limit=10'),
    request(admin, 'GET', '/model/info'),
  ])

  if (!keys.ok) {
    return fail(keys.message)
  }
  const notes = [
    ...keys.value.notes,
    ...(teams.ok ? [] : ['teams: ' + teams.message.split('\n')[0]]),
    ...(models.ok ? [] : ['model spend: ' + models.message.split('\n')[0]]),
  ]

  return ok({
    at: now,
    keys: [...keys.value.rows]
      .sort((a, b) => b.spend - a.spend)
      .slice(0, TOP)
      .map(row => ({ alias: row.alias, hash: row.hash, spend: row.spend, limit: row.limit, isBlocked: row.isBlocked, userId: row.userId, teamId: row.teamId })),
    keyTotal: keys.value.total,
    attention: needsAttention(keys.value.rows, now),
    teams: teams.ok ? parseTeams(teams.value) : [],
    models: models.ok ? parseModelSpend(models.value) : [],
    modelCount: info.ok ? (parseModelNames(info.value)?.length ?? null) : null,
    notes,
  })
}
