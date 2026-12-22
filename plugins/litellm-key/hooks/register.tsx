import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { ViewName } from '../types'

import { adminLink } from './admin-link'
import { adminBusy, stepAdmin } from './admin-pane'
import { authCommand } from './auth'
import { overBudgetBand } from './band'
import type { CommandContext } from './commands'
import { runCommand } from './commands'
import { exceededItems } from './exceeded'
import { clean } from './format'
import type { Reply } from './litellm'
import type { Init, Ports } from './ports'
import { parsePrefs } from './prefs'
import { liveSpeed } from './live-speed'
import { pinged, pinging } from './ping-state'
import { ping, pingRound } from './probe'
import type { Session } from './session'
import { createSession } from './session'
import { configOf, isAdmin } from './settings'
import { dashboard } from './view'

const PANE = 'litellm-key'
const REQUEST_MS = 4_000

const snapshotState = atom({ plugin: 'litellm-key', key: 'snapshot' } as const, null)
const failureState = atom({ plugin: 'litellm-key', key: 'failure' } as const, null)
const loadingState = atom({ plugin: 'litellm-key', key: 'isLoading' } as const, false)
const viewState = atom({ plugin: 'litellm-key', key: 'view' } as const, 'overview')
const rangeState = atom({ plugin: 'litellm-key', key: 'range' } as const, 7)
const sortState = atom({ plugin: 'litellm-key', key: 'sort' } as const, 'spend')
const metricState = atom({ plugin: 'litellm-key', key: 'metric' } as const, 'spend')
const filterState = atom({ plugin: 'litellm-key', key: 'filter' } as const, '')
const dayState = atom({ plugin: 'litellm-key', key: 'day' } as const, null)
const pingState = atom({ plugin: 'litellm-key', key: 'ping' } as const, null)
const adminState = atom({ plugin: 'litellm-key', key: 'admin' } as const, null)

/** Esc closes the pane, except on the Models tab: its filter field keeps Esc, and q or the button close it. */
const paneArgs = (tab: ViewName) =>
  ({ id: PANE, title: 'LiteLLM key', ...(tab === 'models' ? {} : { closeOnEscape: true as const }), rows: 22, columns: 76 }) as const

/** What the person chose is kept for next time; a store that fails only loses that. */
const savePrefs = async ($: EngineInterface): Promise<void> => {
  const prefs = { range: await read($, rangeState), sort: await read($, sortState), metric: await read($, metricState) }

  await $.store.set('prefs', prefs).catch(() => undefined)
}

const loadPrefs = async ($: EngineInterface): Promise<void> => {
  const { range, sort, metric } = parsePrefs(await $.store.get('prefs').catch(() => undefined))
  if (range !== undefined) await update($, rangeState, () => range)
  if (sort !== undefined) await update($, sortState, () => sort)
  if (metric !== undefined) await update($, metricState, () => metric)
}

/** One request, timed, and given up on after `ms`. */
const fetchWithin = async ($: EngineInterface, url: string, init: Init, ms: number): Promise<Reply> => {
  const started = await $.clock.now()
  let timer: { cancel: () => void } | undefined
  const late = new Promise<never>((_, reject) => void (timer = $.clock.after(ms, () => reject(new Error(`no answer within ${ms / 1000}s`)))))

  try {
    const { status, text } = await Promise.race([$.http.fetch(url, init), late])

    return { status, text, ms: (await $.clock.now()) - started }
  } finally {
    timer?.cancel()
  }
}

// `$` stays in this file: the runtime follows it only here, so everything else gets these closures.
const portsOf = ($: EngineInterface): Ports => ({
  now: () => $.clock.now(),
  env: async () => ({
    ANTHROPIC_BASE_URL: await $.env.get('ANTHROPIC_BASE_URL'),
    ANTHROPIC_AUTH_TOKEN: await $.env.get('ANTHROPIC_AUTH_TOKEN'),
    ANTHROPIC_API_KEY: await $.env.get('ANTHROPIC_API_KEY'),
    ANTHROPIC_CUSTOM_HEADERS: await $.env.get('ANTHROPIC_CUSTOM_HEADERS'),
    LITELLM_PROXY_API_BASE: await $.env.get('LITELLM_PROXY_API_BASE'),
    LITELLM_PROXY_API_KEY: await $.env.get('LITELLM_PROXY_API_KEY'),
  }),
  settings: () => $.settings.read(),
  trusted: () => Promise.all([$.settings.read({ source: 'user' }), $.settings.read({ source: 'policy' })]),
  run: (argv, timeoutMs) => $.process.run(argv, { timeoutMs }),
  fetch: (url, init, ms = REQUEST_MS) => fetchWithin($, url, init, ms),
  loading: async isLoading => {
    await update($, loadingState, () => isLoading)
  },
  publish: async (snapshot, failure) => {
    await update($, snapshotState, () => snapshot)
    await update($, failureState, () => failure)
  },
  status: text => $.ui.status(text),
  every: (ms, fn) => $.clock.every(ms, fn),
  toast: message => $.ui.toast(message, { timeoutMs: 8000 }),
  remembered: () => $.store.get('notified'),
  remember: async ids => void (await $.store.set('notified', ids)),
  chosen: () => $.store.get('authSource'),
  choose: async id => void (await $.store.set('authSource', id)),
})

/** Runs one round for the Ping tab and keeps its time beside the rounds before; one at a time. */
const runPingTab = async ($: EngineInterface, session: Session): Promise<void> => {
  const before = await read($, pingState)

  if (!before?.isRunning) {
    await update($, pingState, () => pinging(before))
    const round = await pingRound(session, portsOf($)).catch(() => null)
    await update($, pingState, () => pinged(before, round))
  }
}

/** Reads the Admin lists, after an action when there is one; the action asks its own confirmation first. */
const runAdminTab = async ($: EngineInterface, session: Session, action?: Parameters<typeof stepAdmin>[2]): Promise<void> => {
  const before = await read($, adminState)

  if (!before?.isLoading) {
    await update($, adminState, () => adminBusy(before))
    const { state, isChanged } = await stepAdmin(() => adminOf($, session), before, action)

    await update($, adminState, () => state)
    if (isChanged) void session.load(portsOf($), 'force')
  }
}

/** The tabs that read something measure by themselves the first time they open. */
const startTab = async ($: EngineInterface, session: Session, tab: ViewName): Promise<void> => {
  if (tab === 'ping' && (await read($, pingState)) === null) void runPingTab($, session)
  if (tab === 'admin' && (await read($, adminState)) === null) void runAdminTab($, session)
}

/** What the pane was last told about Esc: whether it closes the pane (it does, except on the tab with the field). */
type PaneMode = { escapes: boolean }

const adminOf = ($: EngineInterface, session: Session) =>
  adminLink(session, portsOf($), {
    surfaces: () => $.session.surfaces(),
    ask: (question, options) => $.ui.ask(question, options),
    copy: async value => (await $.ui.copy({ text: value })).isCopied,
  })

const contextOf = ($: EngineInterface, session: Session, pane: PaneMode): CommandContext => {
  const ports = portsOf($)

  return {
    session,
    now: () => $.clock.now(),
    surfaces: () => $.session.surfaces(),
    ensureFresh: () => session.ensureFresh(ports),
    refresh: () => session.load(ports, 'force'),
    reload: () => session.reload(ports, 'force'),
    openPane: async tab => {
      if (tab !== null) {
        await update($, viewState, () => tab)
      }

      const shown = tab ?? (await read($, viewState))

      pane.escapes = shown !== 'models'
      await startTab($, session, shown)

      return $.ui.open(paneArgs(shown))
    },
    closePane: async () => void (await $.ui.close({ id: PANE })),
    sleep: ms => $.clock.sleep(ms),
    view: async () => ({ tab: await read($, viewState), range: await read($, rangeState), ping: await read($, pingState), admin: await read($, adminState) }),
    copy: async text => {
      try {
        return await $.ui.copy({ text })
      } catch {
        return { isCopied: false, reason: 'refused' } // a clipboard that throws is one that refuses
      }
    },
    ping: () => ping(session, ports),
    auth: words => authCommand(session, ports, words),
    admin: () => adminOf($, session),
  }
}

export const register: Register = (on, options) => {
  const session = createSession()
  const pane: PaneMode = { escapes: true }
  const { state } = session

  state.config = configOf(options)

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'litellm',
      description: 'Show your LiteLLM virtual key: budget, limits, models and usage',
      argumentHint: '[refresh|info|status|pace|usage|compare|day|models|check|json|csv|copy|share|ping|auth|keys|key|grant|org|fallbacks|debug|close|help]',
    })
    state.ticker?.cancel()
    state.ticker = $.clock.every(state.config.refreshSeconds * 1000, () => {
      session.reload(portsOf($), 'tick')
    })
    $.clock.after(250, () => session.reload(portsOf($), 'force'))
    await loadPrefs($)

    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    yield* liveSpeed(session, portsOf($), e, next)
  })

  on('turn.complete', async ($, e, next) => {
    void session.recordTurn(portsOf($), e).catch(() => undefined)
    $.clock.after(1500, () => session.reload(portsOf($), 'turn'))

    return next(e)
  })

  on('command.run', { command: 'litellm' }, ($, e) => runCommand(contextOf($, session, pane), e.args))

  // Unlike a toast, this stays for as long as a budget is spent up, and goes only when the next reading is normal.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const snapshot = await read($, snapshotState)
    const items = snapshot && !e.props.hasSurvey ? exceededItems(snapshot, await $.clock.now()) : []

    return items.length === 0 ? next(e) : overBudgetBand($.ui.resolve(e), items)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const ui = $.ui.resolve(e)
    const snapshot = await read($, snapshotState)
    const failure = await read($, failureState)
    const isLoading = await read($, loadingState)
    const tab = await read($, viewState)
    const range = await read($, rangeState)
    const sort = await read($, sortState)
    const metric = await read($, metricState)
    const filter = await read($, filterState)
    const day = await read($, dayState)
    const ping = await read($, pingState)
    const admin = await read($, adminState)
    const now = await $.clock.now()
    const { config } = state

    return dashboard(ui, {
      snapshot,
      failure,
      isLoading,
      now,
      columns: e.props.bodyColumns,
      placement: e.props.placement,
      hasField: e.surface !== 'mobile',
      isCompact: config.isCompact,
      isUsageShown: config.isUsageShown,
      warnPercent: config.warnPercent,
      refreshSeconds: config.refreshSeconds,
      tab,
      range,
      sort,
      metric,
      filter,
      day,
      ping,
      admin,
      isAdmin: isAdmin(snapshot, config),
      onAdminLoad: () => void runAdminTab($, session),
      onAdminDo: (command, input) => void runAdminTab($, session, { command, input }),
      onPing: () => void runPingTab($, session),
      onRefresh: () => void session.reload(portsOf($), 'force'),
      onClose: () => void $.ui.close({ id: PANE }),
      onCopy: (text, what, press) => {
        const toast = (message: string) => $.ui.toast(message, { timeoutMs: 2500 })

        $.ui.copy({ text, surface: press.surface }).then(result => toast(result.isCopied ? `Copied ${what}` : `Could not copy ${what} (${result.reason})`)).catch(() => undefined)
      },
      onTab: next => {
        void update($, viewState, () => next)
          .then(() => read($, viewState))
          .then(shown => {
            void startTab($, session, shown)
            // Open again to change what Esc does, when the tab that is really showing (two presses can land before a
            // redraw) is not the kind the pane was told about: the one tab that has a field keeps Esc to itself.
            if ((shown !== 'models') !== pane.escapes) {
              pane.escapes = shown !== 'models'

              return $.ui.open(paneArgs(shown))
            }

            return undefined
          })
          .catch(() => undefined)
      },
      onRange: next => void update($, rangeState, () => next).then(() => savePrefs($)),
      onSort: next => void update($, sortState, () => next).then(() => savePrefs($)),
      onMetric: next => void update($, metricState, () => next).then(() => savePrefs($)),
      // Typed or pasted, it goes into a field the engine refuses to draw if it holds a control character.
      onFilter: text => void update($, filterState, () => clean(text)),
      onDay: date => void update($, dayState, () => date),
      onFocusFilter: () => void $.ui.focus({ requestId: PANE, key: 'filter' }).catch(() => undefined),
    })
  })
}
