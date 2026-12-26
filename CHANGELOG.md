# Changelog

<!-- Written by release-please from Conventional Commits (see RELEASING.md). Edit the release PR, not this file. -->

## [0.16.2](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.16.1...litellm-key--v0.16.2) (2026-12-26)


### Fixed

* **litellm-key:** show the router's catch-all fallback for a model without its own chain ([#60](https://github.com/juninmd/cc-litellm/issues/60)) ([0bc65d8](https://github.com/juninmd/cc-litellm/commit/0bc65d8dfdd200fd3b11f17ef7ae429dfb3d1eff))

## [0.16.1](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.16.0...litellm-key--v0.16.1) (2026-12-25)


### Fixed

* **litellm-key:** ask whether 1M is a month or a minute instead of taking a minute ([#59](https://github.com/juninmd/cc-litellm/issues/59)) ([82b4dd7](https://github.com/juninmd/cc-litellm/commit/82b4dd70db5556bc8efa09b32f51935f090b5df1))
* **litellm-key:** find a team by its alias behind others that contain it ([#58](https://github.com/juninmd/cc-litellm/issues/58)) ([70a7965](https://github.com/juninmd/cc-litellm/commit/70a79658e559ee8db34a065775cac3755a289da3))

## [0.16.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.15.1...litellm-key--v0.16.0) (2026-12-24)


### Added

* **litellm-key:** add configurable runway lead-time alert ([#61](https://github.com/juninmd/cc-litellm/issues/61)) ([c6d02f7](https://github.com/juninmd/cc-litellm/commit/c6d02f788181388e0ee3836f402226d2d0052075))

## [0.15.1](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.15.0...litellm-key--v0.15.1) (2026-12-22)


### Fixed

* **litellm-key:** team aliases, top keys by spend and model names on a real proxy ([#56](https://github.com/juninmd/cc-litellm/issues/56)) ([f1dbb2a](https://github.com/juninmd/cc-litellm/commit/f1dbb2aedcff67eb26416d06d2d17eb6bfd9364d))

## [0.15.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.14.1...litellm-key--v0.15.0) (2026-12-20)


### Added

* **litellm-key:** support LiteLLM v1.114 and show key rotation and access ([#53](https://github.com/juninmd/cc-litellm/issues/53)) ([a8a4b1b](https://github.com/juninmd/cc-litellm/commit/a8a4b1b57c5170265f5bf8dd3c02e83f1ae88837))

## [0.14.1](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.14.0...litellm-key--v0.14.1) (2026-12-19)


### Fixed

* handle zero-dollar caps consistently and harden CLI validation ([#50](https://github.com/juninmd/cc-litellm/issues/50)) ([6ba6b7c](https://github.com/juninmd/cc-litellm/commit/6ba6b7cf3995e411d94de4b31131422f919a71ff))

## [0.14.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.13.1...litellm-key--v0.14.0) (2026-12-14)


### Added

* **litellm-key:** model plan to reach the reset, failures by model, cache drop and admin attention list ([#48](https://github.com/juninmd/cc-litellm/issues/48)) ([cb74d68](https://github.com/juninmd/cc-litellm/commit/cb74d687dc5f3c0153dd4029834e503bbc977806))

## [0.13.1](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.13.0...litellm-key--v0.13.1) (2026-11-19)


### Fixed

* **format:** step up a unit instead of printing 1000k ([#43](https://github.com/juninmd/cc-litellm/issues/43)) ([8e1f529](https://github.com/juninmd/cc-litellm/commit/8e1f5294b448802b7c6dca59be87b806d639d082))

## [0.13.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.12.1...litellm-key--v0.13.0) (2026-11-18)


### Added

* **litellm-key:** latency chart and context in use beside tok/s ([#40](https://github.com/juninmd/cc-litellm/issues/40)) ([532f4fb](https://github.com/juninmd/cc-litellm/commit/532f4fbbc5b6a1571118ed0986b931ce57eb802a))

## [0.12.1](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.12.0...litellm-key--v0.12.1) (2026-11-15)


### Fixed

* **litellm-key:** run only the user's apiKeyHelper, retry rejected keys, drop stale speed ([#36](https://github.com/juninmd/cc-litellm/issues/36)) ([7f89d52](https://github.com/juninmd/cc-litellm/commit/7f89d52d2d6e0592c07fc4cd8087e2bcd8c34d4b))

## [0.12.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.11.0...litellm-key--v0.12.0) (2026-11-13)


### Added

* **litellm-key:** live tokens per second while the answer streams ([#34](https://github.com/juninmd/cc-litellm/issues/34)) ([428c9e3](https://github.com/juninmd/cc-litellm/commit/428c9e3f38e8bc93896430ccc1718e84ee5488cc))

## [0.11.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.10.0...litellm-key--v0.11.0) (2026-11-13)


### Added

* **litellm-key:** show the answer speed in the status line ([c0b30dd](https://github.com/juninmd/cc-litellm/commit/c0b30ddcfa41966ab015031a515b294210034af1))
* **litellm-key:** show the answer speed in the status line ([d0c341a](https://github.com/juninmd/cc-litellm/commit/d0c341a320655b546438d14308c83732b3514be0))

## [0.10.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.9.0...litellm-key--v0.10.0) (2026-11-13)


### Added

* **litellm-key:** pick the credential with /litellm auth use ([1fbe60c](https://github.com/juninmd/cc-litellm/commit/1fbe60ce4a77561407aa57ccc4701663dd4b231f))
* **litellm-key:** pick the credential with /litellm auth use ([32521b3](https://github.com/juninmd/cc-litellm/commit/32521b3ed4c6ef9332f8b59f16ca0d54ae9f4dd6))

## [0.9.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.8.0...litellm-key--v0.9.0) (2026-11-13)


### Added

* **litellm-key:** choose the key source and check which are valid ([bd64b55](https://github.com/juninmd/cc-litellm/commit/bd64b555ef6d5896f261154573bc9d098799c147))
* **litellm-key:** choose the key source and check which are valid ([e65e33c](https://github.com/juninmd/cc-litellm/commit/e65e33c40861d15fceb130973f55dfe42c826a26))

## [0.8.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.7.0...litellm-key--v0.8.0) (2026-11-13)


### Added

* **litellm-key:** read the key from apiKeyHelper ([#26](https://github.com/juninmd/cc-litellm/issues/26)) ([8c38a12](https://github.com/juninmd/cc-litellm/commit/8c38a122680c42365efa78825b6b7211c34f83ad))

## [0.7.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.6.0...litellm-key--v0.7.0) (2026-10-08)


### Added

* **litellm-key:** Ping and Admin tabs in the pane ([#14](https://github.com/juninmd/cc-litellm/issues/14)) ([9cc6c8e](https://github.com/juninmd/cc-litellm/commit/9cc6c8e0efed149599167b47b3ab7cf4f260a2bf))

## [0.6.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.5.0...litellm-key--v0.6.0) (2026-10-06)


### Added

* **litellm-key:** usage tabs, report commands, daily alert and exit codes for scripts ([#12](https://github.com/juninmd/cc-litellm/issues/12)) ([d30fce9](https://github.com/juninmd/cc-litellm/commit/d30fce973de51419409641d20be1fc20d4dbaa87))

## [0.5.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.4.0...litellm-key--v0.5.0) (2026-10-06)


### Added

* **litellm-key:** read 30 days, proxy health and latency; harden text from the proxy ([49c1b9d](https://github.com/juninmd/cc-litellm/commit/49c1b9d056032bfe288088ccee8c91f52ace446c))

## [0.4.0](https://github.com/juninmd/cc-litellm/compare/litellm-key--v0.3.0...litellm-key--v0.4.0) (2026-10-04)


### Added

* **litellm-key:** AAA pane, banner and status line on a ports-based split ([#1](https://github.com/juninmd/cc-litellm/issues/1)) ([e9dbfc0](https://github.com/juninmd/cc-litellm/commit/e9dbfc074641f77956228f8fae017de74358d0b0))
* **litellm-key:** read member caps and organizations, edit keys, show model prices ([#7](https://github.com/juninmd/cc-litellm/issues/7)) ([7c33a13](https://github.com/juninmd/cc-litellm/commit/7c33a135cd929abfafcbac8665a60ea068562b8d))
* **litellm-key:** runway forecast, top models and layout fixes (re-lands [#2](https://github.com/juninmd/cc-litellm/issues/2)) ([#3](https://github.com/juninmd/cc-litellm/issues/3)) ([d03088f](https://github.com/juninmd/cc-litellm/commit/d03088f7f0517b1246cb33c395300a287695331a))

## 0.3.0

Homologated against a real LiteLLM v1.99.1 (Postgres, virtual keys, router fallbacks) and Claude Code 2.1.289.

### Added
- **Admin commands**, with a preview, a native confirmation (`--yes` skips it, `--dry-run` stops at the preview) and a read-back of the result:
  `/litellm keys`, `/litellm key new`, `/litellm key block` / `unblock`, `/litellm grant` (key, user or team; increment or `--set`) and `/litellm fallbacks [model]`.
- `litellm_admin_key` option (sensitive: credential store, never printed, sent only to the proxy that accepted the session key).
- A new key goes to the **clipboard**, never to the transcript; if the clipboard cannot take it the key is deleted again (`--reveal` prints it, with a warning).
- **Over-budget banner** above the prompt: stays while any budget (key, user, team, window, model) is spent up, leaves when the numbers are normal.
- The user's proxy **role** (`internal_user`, `proxy_admin`…) in the pane and in `/litellm info`; shown in the `grant --user` preview.
- Blocked and expired keys are named as such (status line, pane, toast) instead of a generic 401.
- README rewritten (English) with translations in `docs/i18n` (pt-BR, es, fr, ja, it, zh-CN, de, ru, tr, hi) and real screenshots.
- `dev/litellm`: a local LiteLLM lab (mock config, optional cluster-derived config, live smoke test) and the screenshot harness `dev/evidence`.

### Fixed
- A key with no user or team no longer produces "unavailable" notes (`/user/info` and `/team/info` answering 404 are expected).
- Raising the budget re-arms the budget warnings (the notified id now includes the limit).
- `$49.99 / $50.00` was shown as "over budget" because 99.98% rounds to 100%: spent up now means spend ≥ limit.
- The "admin commands wait" case explains itself when the session key is rejected.
- Found by an independent review of this release:
  - `--yes=false`, `--reveal=0` and the like read as `true` (a confirmation skipped, a secret printed): a switch now takes no value and the command stops with an error.
  - With `litellm_admin_key` set and the virtual key sent as `x-litellm-api-key`, both went out and LiteLLM v1.99.1 picked the virtual key (HTTP 403 on an admin route). The admin call now carries only the admin key.
  - The admin key could follow an old proxy after the URL or the key changed: it only goes to the root that accepted the current URL and key, and a change makes the plugin ask again first.
  - A clipboard that throws (not just answers "not copied") left the new key behind: it is rolled back like any refusal, and the success line says how to block the key.
  - A grant whose read-back failed was reported as failed although the proxy had applied it, inviting a retry that adds twice: it is reported as applied. A write that timed out says it may still have gone through.
  - A forced refresh asked while another read was in flight was dropped, leaving the status line on the old budget after a grant; it now reads again once the first one ends.
  - Two teams with one alias are refused instead of picking the first; an expiry without a zone is read as UTC; a `$0` cap no longer prints `(null%)`; a key whose cap lives in `litellm_budget_table` is treated as capped by `grant` and `keys`.

### Known limits
- Per-model budgets (`model_max_budget`), temporary budget increases and key regeneration are enterprise-only on the proxy; not offered.
- LiteLLM writes spend in batches, so numbers lag a request by about 10 seconds.
