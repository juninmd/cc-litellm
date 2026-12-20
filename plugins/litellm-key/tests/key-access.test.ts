import { describe, expect, test } from 'claude-code/testing'

import { accessRows, parseAccess, rotationRow } from '../hooks/access'
import { alertsOf } from '../hooks/alerts'
import { details } from '../hooks/details'
import { classify } from '../hooks/failures'
import { facts } from '../hooks/facts'
import { parseKey, parseModelNames, parseModelPrices } from '../hooks/parsers'
import { reply, snapshotOf, standardRoutes, withKey } from './support'

const DAY = 86_400_000
const NOW = Date.parse('2026-10-03T12:00:00Z')

// /key/info of a LiteLLM v1.114.2 key made with auto_rotate, allowed_routes and an object_permission.
const rotating = {
  auto_rotate: true,
  rotation_interval: '30d',
  key_rotation_at: '2026-10-05T12:00:00Z',
  last_rotation_at: '2026-09-05T12:00:00Z',
  allowed_routes: ['llm_api_routes', 'info_routes'],
  object_permission: { mcp_servers: ['github', 'jira'], mcp_access_groups: ['dev'], vector_stores: ['docs'], agents: [] },
  metadata: { tags: ['team-a'], guardrails: ['pii-mask'] },
  allowed_cache_controls: ['no-cache'],
  policies: [],
}

describe('parseAccess', () => {
  test('reads rotation, routes, MCP servers, vector stores, tags, guardrails and cache controls', () => {
    expect(parseAccess(rotating)).toEqual({
      rotatesAt: Date.parse('2026-10-05T12:00:00Z'),
      rotateEvery: '30d',
      lastRotatedAt: Date.parse('2026-09-05T12:00:00Z'),
      routes: ['llm_api_routes', 'info_routes'],
      mcpServers: ['github', 'jira', 'dev (group)'],
      vectorStores: ['docs'],
      agents: [],
      tags: ['team-a'],
      guardrails: ['pii-mask'],
      cacheControls: ['no-cache'],
    })
  })

  test('is undefined for a key with none of it, and ignores a rotation date without auto_rotate', () => {
    expect(parseAccess({ object_permission: { mcp_servers: [] }, metadata: {}, auto_rotate: false, key_rotation_at: '2026-10-05T12:00:00Z' })).toBeUndefined()
    expect(parseKey({}, {}, NOW).access).toBeUndefined()
  })
})

describe('rotation on screen', () => {
  const key = parseKey({}, { ...rotating, status: 'active' }, NOW)

  test('the overview names a rotation within 7 days, and none further off', () => {
    expect(rotationRow(key, NOW)).toEqual({ label: 'Rotates', text: expect.stringContaining('this one stops working'), tone: 'warn' })
    expect(rotationRow(key, NOW + 1.5 * DAY)?.tone).toBe('error')
    expect(rotationRow(key, NOW - 10 * DAY)).toBeNull()
  })

  test('the Details tab lists an Access group', () => {
    const rows = accessRows(key, NOW)

    expect(rows.map(row => row.label)).toEqual(['Rotation', 'Last rotated', 'Routes', 'MCP servers', 'Vector stores', 'Tags', 'Guardrails', 'Cache'])
    expect(rows[0]?.text).toMatch(/^every 30d · next /)
    expect(rows[0]?.tone).toBe('warn')
  })

  test('a toast the day before', () => {
    const snapshot = { key, keyHint: 'sk-…7890' } as unknown as Parameters<typeof alertsOf>[0]

    expect(alertsOf(snapshot, NOW, 80).some(alert => alert.id.startsWith('rotation:'))).toBe(false)
    expect(alertsOf(snapshot, NOW + 1.5 * DAY, 80).find(alert => alert.id.startsWith('rotation:'))?.message).toContain('get the new secret')
  })

  test('reaches the snapshot, the overview facts and the details', async () => {
    const snapshot = await snapshotOf(withKey({ ...rotating, key_rotation_at: new Date(NOW + 2 * DAY).toISOString() }))

    expect(snapshot.key.access?.mcpServers).toEqual(['github', 'jira', 'dev (group)'])
    expect(facts(snapshot, NOW).some(row => row.label === 'Rotates')).toBe(true)
    expect(details(snapshot, NOW, 60).some(group => group.title === 'Access')).toBe(true)
  })
})

// /model/info of LiteLLM v1.114.2: one row a deployment, prices under model_info.
const deployments = {
  data: [
    { model_name: 'cloud/auto', litellm_params: {}, model_info: { input_cost_per_token: 0.001, output_cost_per_token: 0.002, max_input_tokens: 131072 } },
    { model_name: 'cloud/auto', litellm_params: {}, model_info: { input_cost_per_token: 0.005, output_cost_per_token: 0.005, max_input_tokens: 1 } },
    { model_name: 'cloud/long', litellm_params: {}, model_info: { input_cost_per_token: null, max_input_tokens: 350000 } },
  ],
}

describe('a personal key the proxy lists no model to (LiteLLM 1.114)', () => {
  test('parseModelNames and parseModelPrices read /model/info, the first deployment of a group winning', () => {
    expect(parseModelNames(deployments)).toEqual(['cloud/auto', 'cloud/long'])
    expect(parseModelNames('nope')).toBeNull()
    expect(parseModelPrices(deployments, null)).toEqual({
      'cloud/auto': { input: 1000, output: 2000, context: 131072 },
      'cloud/long': { input: null, output: null, context: 350000 },
    })
  })

  test('takes the models and prices from /model/info when /v1/models is empty', async () => {
    const snapshot = await snapshotOf({
      ...withKey({ team_id: null }),
      '/v1/models': reply(200, { data: [], object: 'list' }),
      '/model_group/info': reply(200, { data: [] }),
      '/model/info': reply(200, deployments),
    })

    expect(snapshot.models).toEqual(['cloud/auto', 'cloud/long'])
    expect(snapshot.prices?.['cloud/auto']?.input).toBe(1000)
    expect(snapshot.notes).toEqual([])
  })

  test('leaves a key restricted to no model, or one in a team, alone', async () => {
    const team = await snapshotOf({ ...standardRoutes(), '/v1/models': reply(200, { data: [] }), '/model/info': reply(200, deployments) })

    expect(team.models).toEqual([])
  })
})

describe('a key kept to some routes', () => {
  test('is told which route group to ask for', () => {
    const found = classify(403, { detail: "Virtual key is not allowed to call this route. Only allowed to call routes: ['llm_api_routes']. Tried to call route: /key/info" }, '', 'sk-x', NOW)

    expect(found.kind).toBe('forbidden')
    expect(found.hint).toContain('info_routes')
  })
})
