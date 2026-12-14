import { describe, expect, test } from 'claude-code/testing'

import type { ActivityDay, Snapshot } from '../types'
import { cacheDrop, cacheDropText, cacheShare } from '../hooks/cache'
import { facts } from '../hooks/facts'
import { utcDay } from '../hooks/format'
import { isFailing, usageOver, worstModel } from '../hooks/history'
import { plan, planRow } from '../hooks/plan'
import { usageFacts, usageReport } from '../hooks/report-usage'
import { day, model, usageOf } from './history-fixtures'
import { near } from './near'
import { NOW, snapshotOf } from './support'

const DAY_MS = 86_400_000
const PRICES = {
  'claude-opus-4-1': { input: 15, output: 75, context: 200_000 },
  'claude-sonnet-4-5': { input: 3, output: 15, context: 200_000 },
  'claude-haiku-4-5': { input: 1, output: 5, context: 200_000 },
}

/** A key with $10 left, nine days from its reset, that spent $6 a day on opus all week: it runs out in a day and a half. */
const onOpus = async (models: string[] = Object.keys(PRICES)): Promise<Snapshot> => {
  const base = await snapshotOf()
  const days = Array.from({ length: 7 }, (_, at) => day(utcDay(NOW, 6 - at), 6, [model('claude-opus-4-1', 6, 10, 1_000_000)]))

  return {
    ...base,
    key: { ...base.key, createdAt: null, budget: { ...base.key.budget, limit: 50, spend: 40, resetAt: NOW + 9 * DAY_MS } },
    usage: usageOf(days),
    models,
    prices: Object.fromEntries(models.map(name => [name, PRICES[name as keyof typeof PRICES]])),
  }
}

describe('plan: the model that makes the budget last until its reset', () => {
  test('is the dearest model that lasts, repriced from the week the key really had', async () => {
    const found = plan(await onOpus(), NOW)

    expect(found).toMatchObject({ model: 'claude-haiku-4-5', lasts: true, at: null })
    expect(found && found.perDay).toBeLessThan(10 / 9)
    expect(found && planRow(found, NOW)).toMatchObject({ label: 'Plan', tone: 'ok' })
    expect(found && planRow(found, NOW).text).toMatch(/^claude-haiku-4-5 for the rest lasts until the reset \(~\$0\.\d\d\/day\)$/)
  })

  test('says when even the cheapest model it may call runs out before the reset', async () => {
    const found = plan(await onOpus(['claude-opus-4-1', 'claude-sonnet-4-5']), NOW)

    expect(found).toMatchObject({ model: 'claude-sonnet-4-5', lasts: false })
    expect(found && planRow(found, NOW)).toMatchObject({ tone: 'warn' })
    expect(found && planRow(found, NOW).text).toMatch(/^even claude-sonnet-4-5 runs out in /)
  })

  test('is in the facts of the pane and the pace, right after the allowance', async () => {
    const labels = facts(await onOpus(), NOW).map(row => row.label)

    expect(labels.indexOf('Plan')).toBe(labels.indexOf('Allowance') + 1)
  })

  test('is nothing without a cheaper model, without prices, or when the budget lasts anyway', async () => {
    const snapshot = await onOpus()

    expect(plan(await onOpus(['claude-opus-4-1']), NOW)).toBeNull()
    expect(plan({ ...snapshot, prices: null }, NOW)).toBeNull()
    expect(plan({ ...snapshot, key: { ...snapshot.key, budget: { ...snapshot.key.budget, limit: 500 } } }, NOW)).toBeNull()
  })

  test('is nothing when a model the week used has no price: the repricing would leave it out', async () => {
    const snapshot = await onOpus()
    const prices = { ...snapshot.prices }

    delete prices['claude-opus-4-1']
    expect(plan({ ...snapshot, prices }, NOW)).toBeNull()
  })
})

const cached = (date: string, input: number, read: number): ActivityDay => ({ ...day(date, 5), inputTokens: input, cacheReadTokens: read })
const week = (today: number) =>
  usageOf([...Array.from({ length: 7 }, (_, at) => cached(utcDay(NOW, 7 - at), 1_000_000, 850_000)), cached(utcDay(NOW, 0), 1_000_000, today)])

describe('cacheDrop: the prompt cache stopped saving', () => {
  test('is today against the days before, when today read far less from the cache', () => {
    const drop = cacheDrop(week(410_000))

    near(drop?.today, 0.41)
    near(drop?.usual, 0.85)
    expect(drop && cacheDropText(drop)).toBe('today 41% of input, against 85% the days before: each request costs more')
  })

  test('is nothing when the share held up, or today read too little to say', () => {
    expect(cacheDrop(week(800_000))).toBeNull()
    expect(cacheShare({ inputTokens: 1_000, cacheReadTokens: 0 })).toBeNull()
  })

  test('shows on the Usage tab and in the overview as a warning', async () => {
    const snapshot = { ...(await snapshotOf()), usage: week(100_000) }

    expect(usageFacts(snapshot, 7).find(row => row.label === 'Cache')).toMatchObject({ tone: 'warn' })
    expect(facts(snapshot, NOW).find(row => row.label === 'Cache')?.text).toContain('today 10% of input')
  })
})

describe('failures by model', () => {
  const usage = usageOf([
    day(utcDay(NOW, 1), 4, [model('claude-sonnet-4-5', 3, 189, 1000, 2), model('cloud/auto-long', 1, 58, 1000, 9)]),
    day(utcDay(NOW, 0), 1, [model('claude-haiku-4-5', 1, 23, 1000, 1)]),
  ])

  test('counts what each model failed over the range', () => {
    const totals = usageOver(usage, 7)

    expect(totals.models.map(item => [item.model, item.failed])).toEqual([
      ['claude-sonnet-4-5', 2],
      ['claude-haiku-4-5', 1],
      ['cloud/auto-long', 9],
    ])
    expect(worstModel(totals)?.model).toBe('cloud/auto-long')
  })

  test('marks a model only when it fails often enough to matter', () => {
    expect(isFailing(model('a', 1, 58, 1000, 9))).toBe(true)
    expect(isFailing(model('b', 1, 189, 1000, 2))).toBe(false)
    expect(isFailing(model('c', 1, 10, 1000, 2))).toBe(false)
  })

  test('names the model that failed most beside the failures, and lists them in the report', async () => {
    const snapshot = { ...(await snapshotOf()), usage: { ...usage, history: usage.history.map(item => ({ ...item, failed: 4 })) } }

    expect(usageFacts(snapshot, 7).find(row => row.label === 'Failed')?.text).toMatch(/· 9 on cloud\/auto-long$/)
    expect(usageReport(snapshot, 7)).toMatch(/cloud\/auto-long .*58 requests, 9 failed/)
  })
})
