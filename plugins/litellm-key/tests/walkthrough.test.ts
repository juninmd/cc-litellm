import { describe, expect, test } from 'claude-code/testing'

import { parseUsage } from '../hooks/activity'
import type { KeyRow } from '../hooks/admin'
import { runAdmin } from '../hooks/admin-commands'
import { needsAttention, readAdminView } from '../hooks/admin-view'
import { boot, run, start } from './boot'
import { depsOf, fakeProxy, hashOf } from './fake-proxy'
import { keysOf, mount } from './pane-kit'
import { NOW, keyBody, reply, standardRoutes } from './support'

// What using every feature against a real LiteLLM v1.114.2 turned up, one test for each.
const metrics = (spend: number, requests: number) => ({ metrics: { spend, api_requests: requests, prompt_tokens: 80, completion_tokens: 20 } })
const DAY = '2026-10-03'
const dayOf = (breakdown: unknown) => parseUsage({ results: [{ date: DAY, metrics: { spend: 3, api_requests: 30 }, breakdown }] }, [DAY])

describe('usage names the models the key calls, not the deployments behind them', () => {
  const models = { 'openai/fast': metrics(2, 20), 'openai/large': metrics(1, 10) }

  test('takes the model groups when the proxy reports them', () => {
    const usage = dayOf({ models, model_groups: { 'cloud/auto': metrics(3, 30) } })

    expect(usage?.history[0]?.models.map(item => [item.model, item.spend, item.requests])).toEqual([['cloud/auto', 3, 30]])
    expect(usage?.topModels).toEqual([{ model: 'cloud/auto', spend: 3 }])
  })

  test('keeps the deployments when the groups are missing or leave requests out', () => {
    for (const breakdown of [{ models }, { models, model_groups: {} }, { models, model_groups: { 'cloud/auto': metrics(2, 20) } }]) {
      expect(dayOf(breakdown)?.history[0]?.models.map(item => item.model)).toEqual(['openai/fast', 'openai/large'])
    }
  })
})

describe('/litellm key new', () => {
  const created = (fake: ReturnType<typeof fakeProxy>) => fake.calls.find(call => call.path === '/key/generate')?.body

  test('sends the id of a team named by its alias', async () => {
    const fake = fakeProxy()
    const made = await runAdmin(depsOf(fake), 'key', 'new batch --budget 5 --team platform-eng --yes')

    expect(made.isChanged).toBe(true)
    expect(created(fake)?.team_id).toBe('team-1')
  })

  test('makes no key for a team that is not there: the proxy would, and that key could call nothing', async () => {
    const fake = fakeProxy()
    const made = await runAdmin(depsOf(fake), 'key', 'new batch --team nope --yes')

    expect(made.isChanged).toBe(false)
    expect(made.text).toContain('No team "nope"')
    expect(created(fake)).toBeUndefined()
  })

  test('reads --models all as every model, as key set does', async () => {
    const fake = fakeProxy()

    await runAdmin(depsOf(fake), 'key', 'new batch --models all --yes')
    expect(created(fake)).toBeDefined()
    expect(created(fake)?.models).toBeUndefined()
  })

  test('refuses a list with no name in it instead of opening every model', async () => {
    for (const models of [',', '""', 'all,cloud/auto']) {
      const fake = fakeProxy()
      const made = await runAdmin(depsOf(fake), 'key', `new batch --models ${models} --yes`)

      expect(made.text).toContain('--models takes model names')
      expect(created(fake)).toBeUndefined()
    }
  })
})

describe('admin commands', () => {
  test('keys --team takes an alias', async () => {
    const { text } = await runAdmin(depsOf(fakeProxy()), 'keys', '--team platform-eng')

    expect(text).toContain('1 key · team platform-eng')
    expect(text).toContain('bob-dev')
  })

  test('fallbacks refuses an option it does not have', async () => {
    expect((await runAdmin(depsOf(fakeProxy()), 'fallbacks', '--foo bar')).text).toContain('Unknown option --foo')
  })

  test('grant with no amount says it is missing', async () => {
    const { text } = await runAdmin(depsOf(fakeProxy()), 'grant', '')

    expect(text).toContain('The amount is missing')
    expect(text).not.toContain('undefined')
  })
})

describe('the Admin tab on a proxy with more than a page of keys', () => {
  test('finds the biggest spender and a key near its cap, wherever they are', async () => {
    const quiet = Array.from({ length: 250 }, (_, at) => ({ token: at.toString(16).padStart(64, '0'), key_alias: `bulk-${at}`, spend: 0, max_budget: 5 }))
    const all = [...quiet, { token: hashOf(200), key_alias: 'near-cap', spend: 4.9, max_budget: 5 }, { token: hashOf(201), key_alias: 'expiring', spend: 0, expires: new Date(NOW + 86_400_000).toISOString() }]
    const asked: string[] = []
    const deps = depsOf(fakeProxy())
    const send: typeof deps.admin.send = async (url, init) => {
      if (!url.includes('/key/list')) {
        return deps.admin.send(url, init)
      }
      const query = new URLSearchParams(url.split('?')[1])
      const page = Number(query.get('page') ?? 1)

      asked.push(`${query.get('sort_by')} ${query.get('sort_order')} ${page}`)

      return reply(200, { keys: all.slice((page - 1) * 100, page * 100), total_count: all.length })
    }
    const view = await readAdminView({ ...deps.admin, send }, NOW)

    expect(asked).toEqual(['spend desc 1', 'spend desc 2', 'spend desc 3'])
    expect(view.ok && view.value.keys[0]?.alias).toBe('near-cap')
    expect(view.ok && view.value.attention.map(key => key.alias)).toEqual(['near-cap', 'expiring'])
    expect(view.ok && view.value.notes).toEqual([])
  })

  test('leaves out a key that expired already, even one that is spent up', () => {
    const row: KeyRow = { alias: 'old', hash: hashOf(9), name: null, spend: 6, limit: 5, duration: null, isBlocked: false, expiresAt: NOW - 1, userId: null, teamId: null }

    expect(needsAttention([row], NOW)).toEqual([])
    expect(needsAttention([{ ...row, expiresAt: null }], NOW)).toHaveLength(1)
  })
})

describe('the tabs that read something', () => {
  const headless = { surfaces: [] as const }

  test('copy takes the ping that is on the screen', async ($, on) => {
    const { log, clock } = boot(on)

    await start($, clock)
    await run($, 'tab ping')
    await clock.advance(50)
    await run($, 'copy')
    expect(log.copies[0]).toContain('/v1/models')
    expect(log.copies[0]).not.toContain('No ping yet')
  })

  test('tab ping with no screen pings', async ($, on) => {
    const { clock } = boot(on, headless)

    await start($, clock)
    expect((await run($, 'tab ping')).text).toContain('/v1/models')
  })

  test('tab admin says who it is for instead of showing the overview', async ($, on) => {
    const { log, clock } = boot(on)

    await start($, clock)
    expect((await run($, 'tab admin')).text).toContain('The Admin tab is for proxy admins')
    expect(log.opens).toEqual([])
  })
})

describe('the pane', () => {
  test('full screen has the sections of the dock', async ($, on) => {
    const { clock } = boot(on)

    await start($, clock)
    for (const [placement, isDrawn] of [['full', true], ['dock', true], ['inline', false]] as const) {
      const ui = await mount($, 'terminal', { placement })

      expect((await ui.find({ type: 'Text', text: /^BUDGETS$/ })) !== undefined).toBe(isDrawn)
      await ui.unmount()
    }
  })

  test('counts no models when the proxy lists none', async ($, on) => {
    const { clock } = boot(on, { routes: { ...standardRoutes(), '/v1/models': reply(200, { data: [] }) } })

    await start($, clock)
    expect((await run($, 'info')).text).toMatch(/Models +all proxy models$/m)
  })

  test('offers no +$10 to a key with no cap, which has nothing to add to', async ($, on) => {
    const routes = {
      ...standardRoutes(),
      '/user/info': reply(200, { user_id: 'jane', user_info: { user_id: 'jane', user_role: 'proxy_admin', spend: 1 } }),
      '/key/list': reply(200, { keys: [{ token: hashOf(1), key_alias: 'open', spend: 9, max_budget: null }], total_count: 1 }),
      '/team/list': reply(200, []),
    }
    const { clock } = boot(on, { routes })

    await start($, clock)
    const ui = await mount($, 'terminal')

    await ui.press({ key: 'tab-admin' })
    await clock.advance(50)
    const labels = (await ui.findAll({ type: 'Button' })).map(button => button.props.label)

    expect(await keysOf(ui)).toContain('admin-reload')
    expect(labels).toContain('Block')
    expect(labels).not.toContain('+$10')
  })

  test('the band promises a reset only to a budget that has one', async ($, on) => {
    const { clock } = boot(on, { routes: { ...standardRoutes(), '/key/info': reply(200, keyBody({ spend: 50, budget_reset_at: null, budget_duration: null })) } })

    await start($, clock)
    // Named, not inline: older Claude Code types do not know isCollapsed, newer ones require it.
    const band = { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 100, scroll: { offset: 0, bodyRows: 10 }, view: {} }
    const ui = await $.ui.mount({
      plugin: 'litellm-key',
      surface: 'terminal',
      component: 'AbovePrompt',
      props: band,
    })

    expect(await ui.find({ type: 'Text', text: /until an admin adds budget/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /resets/ })).toBeUndefined()
  })
})
