# sema-model-catalog

Provider & model catalog data consumed by [sema](https://www.npmjs.com/package/@sema-agent/cli) clients (CLI, desktop, web).

## What this is

A single JSON catalog describing model providers (base URLs, API dialects, console/signup links, model context windows and output caps). sema clients fetch `dist/catalog.json`, validate it strictly, and fall back to a bundled copy when offline — the catalog is additive convenience data, never a hard dependency.

## Consumption endpoints

- `https://raw.githubusercontent.com/sema-agent/sema-model-catalog/main/dist/catalog.json`
- `https://cdn.jsdelivr.net/gh/sema-agent/sema-model-catalog@main/dist/catalog.json` (CDN mirror)

Clients verify `dist/catalog.sha256` (transport-corruption check), enforce https + a host allowlist, and reject any document whose `schemaVersion` they do not support — never partially parsing an unknown format. Self-hosting: mirror this repo and point clients at your copy via the `SEMA_CATALOG_SOURCES` environment variable (comma-separated URLs).

## Layout

- `catalog/providers/<id>.json` — one file per provider (review granularity)
- `dist/catalog.json` — the aggregated document clients consume: `{ schemaVersion, generatedAt, providers: [...] }`
- `dist/catalog.sha256` — SHA-256 of `dist/catalog.json`
- `scripts/validate.mjs` — validates the catalog with the exact validator sema clients use (`@sema-agent/client-core`), plus repo invariants

## Row shape (schemaVersion 1)

Each provider row: `id`, `name`, `baseUrl` (https only), `api` (`anthropic-messages` | `openai-completions`), `authEnv`, `models[]` (`id`, `contextWindow`, `maxTokens`), optional `consoleUrl` / `signupUrl` / `note` / `source`, and optional `deviceAuth: { kind: "device_code", docsUrl }` as a capability flag only.

Security invariants (CI-enforced): all `baseUrl` are https; `deviceAuth` never carries client IDs or endpoint URLs (auth parameters are compiled into clients, never downloaded — a downloadable auth endpoint would be a phishing surface).

## Contributing

PRs welcome for: missing `consoleUrl`/`signupUrl` links, model list corrections, context-window / max-output fixes. New providers are added by maintainer review only (listing a provider means vouching for its base URL). Upstream data sync (models.dev) is planned; corrections will then live in an overrides layer so syncs never clobber them.

## License

MIT (data and scripts).
