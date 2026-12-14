import type { ActivityDay, Usage } from '../types'

// The full days before today that set what the cache usually reads.
const USUAL_DAYS = 7
// Fewest input tokens a day needs before its cache share says anything: a few requests swing it either way.
const MIN_INPUT = 50_000
// A cache that usually reads less than this much of the input is not one whose drop costs money.
const MIN_USUAL = 0.4
// Points the share has to fall below the usual one to be worth a warning.
const DROP = 0.2

/** What share of a day's input came from the prompt cache; null when the day read too little to say. */
export const cacheShare = (day: Pick<ActivityDay, 'inputTokens' | 'cacheReadTokens'>, minInput = MIN_INPUT): number | null =>
  day.inputTokens >= minInput && day.cacheReadTokens <= day.inputTokens ? day.cacheReadTokens / day.inputTokens : null

export type CacheDrop = {
  /** Today's share of the input read from the cache. */
  today: number
  /** The same share over the full days before, weighted by their input. */
  usual: number
}

/**
 * Today against the week before, when the cache stopped reading what it usually reads. A cache that falls from 85% to
 * 40% of the input makes every request cost more, with nothing else to say why: a system prompt that changes each turn,
 * a switch of model. Null when today or the days before read too little, or the share held up.
 */
export const cacheDrop = (usage: Usage): CacheDrop | null => {
  const today = usage.history[usage.history.length - 1]
  const before = usage.history.slice(-1 - USUAL_DAYS, -1)
  const input = before.reduce((total, day) => total + day.inputTokens, 0)
  const cached = before.reduce((total, day) => total + day.cacheReadTokens, 0)
  const share = today ? cacheShare(today) : null
  const usual = cacheShare({ inputTokens: input, cacheReadTokens: cached })

  if (share === null || usual === null || usual < MIN_USUAL || share > usual - DROP) {
    return null
  }

  return { today: share, usual }
}

const pct = (share: number): string => `${Math.round(share * 100)}%`

/** The warning in words, for the Usage tab and the reports. */
export const cacheDropText = (drop: CacheDrop): string =>
  `today ${pct(drop.today)} of input, against ${pct(drop.usual)} the days before: each request costs more`
