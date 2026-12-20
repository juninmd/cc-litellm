// Live checks of what LiteLLM 1.114 changed for a virtual key, against the lab proxy:
//   bun dev/litellm/smoke-access.ts
// - a personal key whose user has no record gets an empty /v1/models, though it may call every model;
// - auto_rotate, allowed_routes and object_permission (MCP servers, vector stores) show in /key/info.
// It creates keys named smoke-access-* and deletes them at the end.
import { details } from '../../plugins/litellm-key/hooks/details'
import { fetchSnapshot } from '../../plugins/litellm-key/hooks/litellm'
import type { Http } from '../../plugins/litellm-key/hooks/litellm'

const URL_ = (process.env.LITELLM_URL ?? 'http://127.0.0.1:4000').replace(/\/+$/, '')
const ADMIN_KEY = process.env.LITELLM_ADMIN_KEY ?? process.env.LITELLM_MASTER_KEY ?? 'sk-local-master-key'
const MODEL = process.env.SMOKE_MODEL ?? 'cloud/auto'
const RUN = Date.now().toString(36)

let failures = 0
const check = (label: string, passed: boolean, detail = ''): void => {
  failures += passed ? 0 : 1
  console.log(`  ${passed ? '\x1b[32m✔\x1b[0m' : '\x1b[31m✗\x1b[0m'} ${label}${detail ? `  \x1b[2m${detail}\x1b[0m` : ''}`)
}

const http: Http = async (url, headers) => {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) })

  return { status: response.status, text: await response.text() }
}

const generate = async (body: Record<string, unknown>): Promise<string> => {
  const response = await fetch(`${URL_}/key/generate`, {
    method: 'POST',
    headers: { authorization: `Bearer ${ADMIN_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = (await response.json()) as { key?: string }

  if (!json.key) {
    throw new Error(`/key/generate answered ${response.status}`)
  }

  return json.key
}

const snapshotOf = (key: string) =>
  fetchSnapshot({
    credentials: { roots: [URL_], host: new URL(URL_).host, key, keySource: 'smoke', headers: { accept: 'application/json', authorization: `Bearer ${key}` } },
    http,
    now: Date.now(),
    pinnedRoot: null,
    wantRelated: true,
    wantUsage: false,
    refreshSlow: true,
    previous: null,
  })

const main = async (): Promise<void> => {
  console.log(`\x1b[1mlitellm-key access smoke\x1b[0m  ${URL_}  run ${RUN}`)
  const keys: string[] = []

  try {
    const orphan = await generate({ key_alias: `smoke-access-orphan-${RUN}`, user_id: `smoke-access-nobody-${RUN}` })

    keys.push(orphan)
    const listed = await http(`${URL_}/v1/models`, { authorization: `Bearer ${orphan}` })
    const first = await snapshotOf(orphan)

    console.log(`    /v1/models for a key whose user has no record: ${listed.text.slice(0, 80)}`)
    check('its models still listed (from /model/info)', first.ok && (first.snapshot.models ?? []).includes(MODEL), first.ok ? `${first.snapshot.models?.length ?? 0} models` : first.failure.message)
    check('with their prices', first.ok && typeof first.snapshot.prices?.[MODEL]?.input === 'number')

    const rotating = await generate({
      key_alias: `smoke-access-rotating-${RUN}`,
      auto_rotate: true,
      rotation_interval: '30d',
      object_permission: { vector_stores: ['smoke-docs'] },
      metadata: { tags: ['smoke'] },
    })

    keys.push(rotating)
    const second = await snapshotOf(rotating)
    const access = second.ok ? second.snapshot.key.access : undefined

    check('rotation read', access?.rotateEvery === '30d' && typeof access.rotatesAt === 'number', JSON.stringify(access ?? null).slice(0, 120))
    check('vector stores and tags read', access?.vectorStores.join() === 'smoke-docs' && access.tags.join() === 'smoke')
    check('an Access group on the Details tab', second.ok && details(second.snapshot, Date.now(), 60).some(group => group.title === 'Access'))

    const fenced = await generate({ key_alias: `smoke-access-fenced-${RUN}`, allowed_routes: ['llm_api_routes'] })

    keys.push(fenced)
    const third = await snapshotOf(fenced)

    check('a key kept to llm_api_routes is told to ask for info_routes', !third.ok && (third.failure.hint ?? '').includes('info_routes'), third.ok ? 'read' : third.failure.message.slice(0, 100))
  } finally {
    await fetch(`${URL_}/key/delete`, {
      method: 'POST',
      headers: { authorization: `Bearer ${ADMIN_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ keys }),
    })
  }
  console.log(failures === 0 ? '\n\x1b[32mall checks passed\x1b[0m' : `\n\x1b[31m${failures} check(s) failed\x1b[0m`)
  process.exit(failures === 0 ? 0 : 1)
}

await main()
