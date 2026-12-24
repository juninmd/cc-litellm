import { describe, expect, test } from 'claude-code/testing'

import { alertsOf } from '../hooks/alerts'
import { runwayDue, runwayDueText } from '../hooks/runway'
import { configOf } from '../hooks/settings'
import { NOW, snapshotOf, withKey } from './support'

const spending = (spend: number, extra: Record<string, unknown> = {}) => snapshotOf(withKey({ spend, ...extra }))

describe('runwayDue', () => {
  test('fires only for a forecast inside its lead time', async () => {
    const urgent = await spending(45) // out in 2d 6h, before the reset
    const open = await spending(12.5, { budget_duration: null, budget_reset_at: null }) // out in 17d

    expect(runwayDue(urgent, NOW, 0)).toBeNull()
    expect(runwayDue(urgent, NOW, 3)).toMatchObject({ perDay: 14.2 / 6.5, resetAt: Date.parse('2026-10-10T00:00:00Z') })
    expect(runwayDue(urgent, NOW, 2)).toBeNull() // 2d 6h is over two days
    expect(runwayDue(open, NOW, 18)).toMatchObject({ perDay: 14.2 / 6.5, resetAt: null })
    expect(runwayDue(open, NOW, 17)).toBeNull() // 17 days and a bit is over 17
    expect(runwayDue(await spending(12.5), NOW, 30)).toBeNull() // lasts until the reset
    expect(runwayDue(await spending(12.5, { max_budget: null }), NOW, 30)).toBeNull()
  })

  test('names the pace and, when it has one, the reset', async () => {
    const urgent = runwayDue(await spending(45), NOW, 3)
    const open = runwayDue(await spending(12.5, { budget_duration: null, budget_reset_at: null }), NOW, 18)

    expect(urgent && runwayDueText(urgent, NOW)).toBe('runs out in 2d 6h at $2.18/day (resets in 6d 12h)')
    expect(open && runwayDueText(open, NOW)).toBe('runs out in 17d at $2.18/day')
  })
})

describe('the runway alert', () => {
  test('is a toast once a budget window when the forecast is inside the lead time', async () => {
    const base = await spending(45)
    const alert = alertsOf(base, NOW, 80, 0, 3).find(item => item.id.startsWith('runway:'))

    expect(alert).toEqual({
      id: `runway:sk-...7890:${Date.parse('2026-10-10T00:00:00Z') / 60_000}:50:3`,
      message: 'Budget runs out in 2d 6h at $2.18/day (resets in 6d 12h)',
    })
    // far off, off, or a budget that lasts until the reset: no alert
    expect(alertsOf(base, NOW, 80, 0, 2).some(item => item.id.startsWith('runway:'))).toBe(false)
    expect(alertsOf(base, NOW, 80, 0).some(item => item.id.startsWith('runway:'))).toBe(false)
    expect(alertsOf(await spending(12.5), NOW, 80, 0, 30).some(item => item.id.startsWith('runway:'))).toBe(false)
    // the same window tells a different lead time separately
    expect(alertsOf(base, NOW, 80, 0, 7).find(item => item.id.startsWith('runway:'))?.id).not.toBe(alert?.id)
  })

  test('covers a key with no reset once the configured lead time reaches its forecast', async () => {
    const base = await spending(12.5, { budget_duration: null, budget_reset_at: null })

    expect(alertsOf(base, NOW, 80, 0, 17).some(item => item.id.startsWith('runway:'))).toBe(false) // 17 days and change
    expect(alertsOf(base, NOW, 80, 0, 18).find(item => item.id.startsWith('runway:'))?.message).toBe(
      'Budget runs out in 17d at $2.18/day',
    )
  })
})

describe('the runway_alert_days option', () => {
  test('is whole days, zero (off) by default, and bounded to a year', () => {
    expect(configOf({}).runwayAlertDays).toBe(0)
    expect(configOf({ runway_alert_days: 7 }).runwayAlertDays).toBe(7)
    expect(configOf({ runway_alert_days: 7.6 }).runwayAlertDays).toBe(8)
    expect(configOf({ runway_alert_days: -2 }).runwayAlertDays).toBe(0)
    expect(configOf({ runway_alert_days: 'soon' }).runwayAlertDays).toBe(0)
    expect(configOf({ runway_alert_days: 999 }).runwayAlertDays).toBe(365)
  })
})
