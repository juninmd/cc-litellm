import type { KeyAccess, KeyInfo } from '../types'
import { isoDay, shortDate } from './calendar'
import { until } from './format'
import type { Json } from './json'
import { date, isObject, strings } from './json'
import type { Row, Tone } from './summary'

const DAY_MS = 86_400_000

/** A rotation this close is worth a line on the overview: the secret Claude Code holds is about to stop working. */
export const ROTATION_SOON_MS = 7 * DAY_MS

const isEmpty = (access: KeyAccess): boolean =>
  access.rotatesAt === null &&
  access.rotateEvery === null &&
  access.lastRotatedAt === null &&
  [access.routes, access.mcpServers, access.vectorStores, access.agents, access.tags, access.guardrails, access.cacheControls].every(
    list => list.length === 0,
  )

/** What `/key/info` says the key may reach beyond models and budgets, and when the proxy rotates it; undefined when none. */
export const parseAccess = (info: Json): KeyAccess | undefined => {
  const permission = isObject(info.object_permission) ? info.object_permission : {}
  const metadata = isObject(info.metadata) ? info.metadata : {}
  const isRotating = info.auto_rotate === true
  const access: KeyAccess = {
    rotatesAt: isRotating ? date(info.key_rotation_at) : null,
    rotateEvery: isRotating && typeof info.rotation_interval === 'string' ? info.rotation_interval : null,
    lastRotatedAt: date(info.last_rotation_at),
    routes: strings(info.allowed_routes),
    mcpServers: [...strings(permission.mcp_servers), ...strings(permission.mcp_access_groups).map(group => `${group} (group)`)],
    vectorStores: strings(permission.vector_stores),
    agents: [...strings(permission.agents), ...strings(permission.agent_access_groups).map(group => `${group} (group)`)],
    tags: strings(metadata.tags),
    guardrails: [...new Set([...strings(metadata.guardrails), ...strings(info.guardrails), ...strings(info.policies)])],
    cacheControls: strings(info.allowed_cache_controls),
  }

  return isEmpty(access) ? undefined : access
}

const listed = (items: readonly string[], max = 4): string | null =>
  items.length === 0 ? null : `${items.slice(0, max).join(', ')}${items.length > max ? `, +${items.length - max}` : ''}`

const onDay = (at: number, now: number): string => `${shortDate(isoDay(at))} · ${until(at, now) ?? ''}`

/** The overview line for a rotation that is near, or past due; null while it is far or there is none. */
export const rotationRow = (key: KeyInfo, now: number): Row | null => {
  const at = key.access?.rotatesAt ?? null

  if (at === null || at - now >= ROTATION_SOON_MS) {
    return null
  }

  return {
    label: 'Rotates',
    text: `${until(at, now) ?? 'now'}: the proxy issues a new secret, and this one stops working`,
    tone: at - now < DAY_MS ? 'error' : 'warn',
  }
}

/** The Details tab's Access group: rotation, routes, MCP servers, vector stores, agents, tags, guardrails. */
export const accessRows = (key: KeyInfo, now: number): Row[] => {
  const access = key.access

  if (!access) {
    return []
  }
  const rows: Row[] = []
  const add = (label: string, text: string | null, tone: Tone = 'ok'): void => {
    if (text) {
      rows.push({ label, text, tone })
    }
  }
  const soon = access.rotatesAt !== null && access.rotatesAt - now < ROTATION_SOON_MS

  add(
    'Rotation',
    access.rotateEvery === null && access.rotatesAt === null
      ? null
      : [access.rotateEvery && `every ${access.rotateEvery}`, access.rotatesAt !== null && `next ${onDay(access.rotatesAt, now)}`]
          .filter(Boolean)
          .join(' · '),
    soon ? 'warn' : 'ok',
  )
  add('Last rotated', access.lastRotatedAt === null ? null : shortDate(isoDay(access.lastRotatedAt)))
  add('Routes', listed(access.routes))
  add('MCP servers', listed(access.mcpServers))
  add('Vector stores', listed(access.vectorStores))
  add('Agents', listed(access.agents))
  add('Tags', listed(access.tags))
  add('Guardrails', listed(access.guardrails))
  add('Cache', listed(access.cacheControls))

  return rows
}
