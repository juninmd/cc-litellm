import { describe, expect, test } from 'claude-code/testing'

import type { AdminView } from '../types'
import type { KeyRow } from '../hooks/admin'
import { needsAttention } from '../hooks/admin-view'
import { adminText } from '../hooks/tab-admin'

const NOW = Date.parse('2026-10-03T12:00:00Z')
const DAY_MS = 86_400_000
const row = (alias: string, spend: number, limit: number | null, patch: Partial<KeyRow> = {}): KeyRow => ({
  alias,
  hash: `${alias}-hash`,
  name: null,
  spend,
  limit,
  duration: null,
  isBlocked: false,
  expiresAt: null,
  userId: null,
  teamId: null,
  ...patch,
})

describe('needsAttention: the keys that will stop someone soon', () => {
  const rows = [
    row('big-spender', 88, 150),
    row('ci-runner', 24.5, 25),
    row('batch', 20, 20),
    row('intern', 3.1, 10, { expiresAt: NOW + DAY_MS }),
    row('old', 1, 10, { expiresAt: NOW - DAY_MS }),
    row('later', 1, 10, { expiresAt: NOW + 30 * DAY_MS }),
    row('stopped', 50, 50, { isBlocked: true }),
    row('open', 500, null),
  ]

  test('lists spent up first, then near the cap, then expiring, whatever they spent', () => {
    expect(needsAttention(rows, NOW).map(key => [key.alias, key.reason])).toEqual([
      ['batch', 'spent'],
      ['ci-runner', 'near'],
      ['intern', 'expiring'],
    ])
  })

  test('treats a $0 cap as spent up, not as missing, and prints it as 100%', () => {
    const frozen = row('frozen', 0, 0)
    const attention = needsAttention([frozen], NOW)

    expect(attention).toEqual([{ alias: 'frozen', hash: 'frozen-hash', spend: 0, limit: 0, expiresAt: null, reason: 'spent' }])
    const view: AdminView = { at: NOW, keys: [], keyTotal: 1, attention, teams: [], models: [], modelCount: null, notes: [] }

    expect(adminText(view)).toContain('frozen  $0.00 / $0.00 (100%) · spent up')
  })

  test('says why in the text of the tab, above the biggest spenders', () => {
    const view: AdminView = {
      at: NOW,
      keys: [],
      keyTotal: rows.length,
      attention: needsAttention(rows, NOW),
      teams: [],
      models: [],
      modelCount: null,
      notes: [],
    }
    const lines = adminText(view).split('\n')

    expect(lines.slice(0, 4)).toEqual([
      'Needs attention',
      '  batch  $20.00 / $20.00 (100%) · spent up',
      '  ci-runner  $24.50 / $25.00 (98%) · near its cap',
      '  intern  $3.10 / $10.00 (31%) · expires in 1d',
    ])
    expect(adminText({ ...view, attention: [] }).split('\n')[0]).toBe('Keys (8, top by spend)')
  })
})
