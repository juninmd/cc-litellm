import { describe, expect, test } from 'claude-code/testing'
import { fetchSnapshot } from '../hooks/litellm'
import { parseModelPrices } from '../hooks/parsers'
import { credentials, request } from './factories'
import { BASE, reply, router, standardRoutes } from './support'

describe('fetchSnapshot, across roots and refusals', () => {
  test('a timeout on the first root does not stop the next one from being tried', async () => {
    const { http } = router(standardRoutes())
    const flaky = async (url: string, headers: Record<string, string>) => {
      if (url.startsWith(`${BASE}/anthropic/`)) {
        throw new Error('no answer within 4s')
      }

      return http(url, headers)
    }
    const result = await fetchSnapshot(request(flaky, { credentials: credentials({ roots: [`${BASE}/anthropic`, BASE] }) }))

    expect(result.ok).toBe(true)
    expect(result.ok && result.root).toBe(BASE)
  })

  test('a refused connection is not tried again on the other roots: they are on the same host', async () => {
    const calls: string[] = []
    const refused = async (url: string): Promise<never> => {
      calls.push(url)
      throw new Error('connect ECONNREFUSED')
    }
    const result = await fetchSnapshot(request(refused, { credentials: credentials({ roots: [`${BASE}/anthropic`, BASE] }) }))

    expect(!result.ok && result.failure.kind).toBe('network')
    expect(calls).toHaveLength(1)
  })

  test('says the proxy is unreachable only when every root failed to answer', async () => {
    const down = async (): Promise<never> => {
      throw new Error('no answer within 4s')
    }
    const result = await fetchSnapshot(request(down, { credentials: credentials({ roots: [`${BASE}/anthropic`, BASE] }) }))

    expect(!result.ok && result.failure.kind).toBe('network')
  })

  test('a budget this key may not read is said once, and not asked again until the slow reads', async () => {
    const routes = { ...standardRoutes(), '/team/info': reply(403, { detail: 'nope' }) }
    const first = await fetchSnapshot(request(router(routes).http))
    const previous = first.ok ? first.snapshot : null
    const note = 'team budget not readable with this key (/team/info answered 403)'

    expect(previous?.notes).toEqual([note])

    const fast = router(routes)
    const next = await fetchSnapshot(request(fast.http, { refreshSlow: false, previous }))

    expect(fast.calls.some(call => call.url.includes('/team/info'))).toBe(false)
    expect(next.ok && next.snapshot.notes).toEqual([note])
    expect(next.ok && next.snapshot.team).toBeNull()

    const slow = router(routes)

    await fetchSnapshot(request(slow.http, { refreshSlow: true, previous }))
    expect(slow.calls.some(call => call.url.includes('/team/info'))).toBe(true)
  })

  test('a 401 on the user budget is a fact about the key, not a proxy that failed', async () => {
    const result = await fetchSnapshot(request(router({ ...standardRoutes(), '/user/info': reply(401, { detail: 'no' }) }).http))

    expect(result.ok && result.snapshot.notes).toEqual(['user budget not readable with this key (/user/info answered 401)'])
  })
})

describe('parseModelPrices, with an empty list of models', () => {
  test('keeps every model: to LiteLLM a key with no models listed may call them all', () => {
    const body = { data: [{ model_group: 'a', input_cost_per_token: 0.000001 }, { model_group: 'b', input_cost_per_token: 0.000002 }] }

    expect(Object.keys(parseModelPrices(body, []) ?? {}).sort()).toEqual(['a', 'b'])
    expect(Object.keys(parseModelPrices(body, ['b']) ?? {})).toEqual(['b'])
  })
})
