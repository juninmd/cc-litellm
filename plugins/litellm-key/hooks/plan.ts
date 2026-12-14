import type { ModelPrice, Snapshot, UsageModel } from '../types'
import { totalsOf } from './history'
import { money, until } from './format'
import { runway } from './runway'
import type { Row } from './summary'

const DAY_MS = 86_400_000
// The days of history the runway sets its pace on; the plan reprices the same days.
const WEEK = 7
// A model has to cost at least this much less than the week did to be a plan rather than the same thing.
const CHEAPER = 0.9

/** A model the key can call, and what the last week would have cost a day had it all gone to that model. */
export type Plan = {
  model: string
  perDay: number
  /** True when at that pace the budget lasts until its reset. */
  lasts: boolean
  /** When the budget would run out at that pace, if it does before the reset. */
  at: number | null
}

const cost = (item: Pick<UsageModel, 'inputTokens' | 'outputTokens'>, price: ModelPrice): number =>
  (item.inputTokens * (price.input ?? 0) + item.outputTokens * (price.output ?? 0)) / 1e6

const isPriced = (price: ModelPrice | undefined): price is ModelPrice => price !== undefined && price.input !== null && price.output !== null

/**
 * When the budget runs out before its reset, the model that would have made it last: the week's tokens repriced at each
 * model the key may call, scaled by what the week really cost against what the prices say it cost (so caching and
 * discounts carry over). The dearest model that lasts is the plan; when none does, the cheapest, and when it runs out.
 * Null unless the runway runs out before the reset, every model the week used has a price and a split of its tokens, and
 * some model the key may call is cheaper by a tenth or more.
 */
export const plan = (snapshot: Snapshot, now: number): Plan | null => {
  const found = runway(snapshot, now)
  const { prices, usage, key } = snapshot

  if (found?.kind !== 'runs-out' || !prices || !usage || key.budget.limit === null) {
    return null
  }
  const used = totalsOf(usage.history.slice(-WEEK)).models.filter(item => item.spend > 0)
  const priced = used.every(item => isPriced(prices[item.model]) && item.inputTokens + item.outputTokens > 0)

  if (used.length === 0 || !priced) {
    return null
  }
  const listed = used.reduce((total, item) => total + cost(item, prices[item.model] as ModelPrice), 0)

  if (!(listed > 0)) {
    return null
  }
  const left = key.budget.limit - key.budget.spend
  const days = (found.resetAt - now) / DAY_MS
  const options = Object.entries(prices)
    .filter((entry): entry is [string, ModelPrice] => isPriced(entry[1]))
    .filter(([name]) => snapshot.models === null || snapshot.models.includes(name))
    .map(([model, price]) => {
      const perDay = found.perDay * (used.reduce((total, item) => total + cost(item, price), 0) / listed)
      const lasts = perDay * days <= left

      return { model, perDay, lasts, at: lasts || !(perDay > 0) ? null : now + (left / perDay) * DAY_MS }
    })
    .filter(option => option.perDay <= found.perDay * CHEAPER)
    .sort((a, b) => b.perDay - a.perDay || (a.model < b.model ? -1 : 1))

  return options.find(option => option.lasts) ?? options[options.length - 1] ?? null
}

/** The plan as a row of the pane and of /litellm pace. */
export const planRow = (found: Plan, now: number): Row => ({
  label: 'Plan',
  text: found.lasts
    ? `${found.model} for the rest lasts until the reset (~${money(found.perDay)}/day)`
    : `even ${found.model} runs out ${until(found.at, now)} (~${money(found.perDay)}/day)`,
  tone: found.lasts ? 'ok' : 'warn',
})
