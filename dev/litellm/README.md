# dev/litellm: a real LiteLLM on your laptop

LiteLLM **v1.114.2** + Postgres 18 in Docker, on `127.0.0.1:4000`. Virtual keys, budgets, teams, spend and the router
fallbacks are the real thing; only the model answers can be canned. Used to homologate `litellm-key` and to take the
screenshots in the root README. The smoke tests pass against v1.114.2 (CI runs them on every change).

```bash
docker compose -f dev/litellm/docker-compose.yml up -d      # config.mock.yaml: zero provider keys
curl -fsS http://127.0.0.1:4000/health/liveliness            # "I'm alive!"
bun dev/litellm/smoke.ts                                     # live homologation of the plugin's own modules
docker compose -f dev/litellm/docker-compose.yml down -v     # stop and wipe the database
```

A second lab next to a running one: `LITELLM_PORT=4001 docker compose -p other -f dev/litellm/docker-compose.yml up -d`,
then `LITELLM_URL=http://127.0.0.1:4001 bun dev/litellm/smoke.ts`.

**Upgrading from the v1.99.1 lab (Postgres 16):** run `docker compose -f dev/litellm/docker-compose.yml down -v` once.
Postgres 18 refuses to start on a volume that Postgres 16 initialised; the lab data is disposable.

Admin UI: <http://127.0.0.1:4000/ui/> (user `admin`, password = the master key). The local master key is
`sk-local-master-key`: a throwaway for this lab, never a real credential.

## Files

| File | What |
| --- | --- |
| `docker-compose.yml` | Postgres 18 + `litellm:v1.114.2` (BerriAI stopped publishing `litellm-database` after v1.110.4). `LITELLM_CONFIG` picks the config (default `config.mock.yaml`), `LITELLM_PORT` the host port (default 4000). |
| `config.mock.yaml` | **Committed.** Mirrors a real "auto" setup: a weighted `cloud/auto` group, fallback and context-window chains, and `demo/always-429`, a model that always fails so the router visibly falls back. Demo prices ($1 per 1k tokens) make a few requests move a budget. |
| `from-cluster.py` | Builds `config.cluster.yaml` + `.env` from the proxy running in your Kubernetes cluster (read-only `kubectl`). Copies **only** the provider variables the `model_list` references. Never prints a secret. |
| `config.cluster.yaml`, `.env` | **Git-ignored, generated.** Your cluster's routing and provider keys. This repository is public: never commit them. |
| `smoke-access.ts` | What v1.114 changed for a key: the empty `/v1/models` of a key whose user has no record, `auto_rotate`, `object_permission` and `allowed_routes`. Creates `smoke-access-*` keys and deletes them. |
| `smoke.ts` | Runs the plugin's real modules against the proxy: `key new`, snapshot, spend through `cloud/auto`, `grant`, `block`/`unblock`, `keys`, `fallbacks`, a forced fallback, failure modes, cleanup. Creates `smoke-*` keys and deletes them. |

## Using your cluster's routing

```bash
python dev/litellm/from-cluster.py --namespace NS --configmap CM --secret SECRET
LITELLM_CONFIG=config.cluster.yaml docker compose -f dev/litellm/docker-compose.yml up -d
```

`from-cluster.py` also adds `demo/always-429` and a demo price, and turns on
`dangerously_allow_mock_testing_request_params` (local only) so a request may carry `mock_testing_fallbacks` to force the
fallback chain. Requests to real providers cost real quota: the smoke test sends a handful of one-word prompts.

## Things this lab taught

- LiteLLM writes spend to Postgres in batches (about every 10 s), so a number lags the request that caused it.
- `model_max_budget` (per-model budgets) and `temp_budget_increase` need an enterprise license on the proxy; the
  open-source proxy refuses the first and ignores the second.
- A key that does not exist in the database (the master key, a `config.yaml` key) has no `/key/info` record.
- From v1.114, `/v1/models` and `/model_group/info` list **no** model to a personal key (no team, no model list) whose
  `user_id` has no user record, although the key may call every model; `/model/info` still lists them, and the plugin
  falls back to it.
- A key with `allowed_routes: ["llm_api_routes"]` may not read its own `/key/info`; `info_routes` lets it.
- `/user/daily/activity` refuses a key with no user ("Service-account keys cannot query user analytics").
- `/user/info` answers 404 for a key with no user, and `/team/info` for one with no team: not an error for the plugin.
