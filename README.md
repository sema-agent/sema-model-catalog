<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/lockup-dark.svg">
  <img src="assets/brand/lockup-light.svg" alt="Sema Agent" height="40">
</picture>

English · [中文](README.zh-CN.md)

# Sema Agent Model Catalog

One JSON file that lists model providers: how to reach each one, and the context window and output limit of its models.

[Sema Agent](https://github.com/sema-agent/sema) is an agent system you install on your own machines: terminal, service or library. Bring your model; your rules allow, ask or deny.

> **Status:** Stable · JSON data, `schemaVersion` 1; not an npm package · MIT · Docs → [sema-agent.com/models/](https://sema-agent.com/models/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/map-dark.svg">
  <img src="assets/brand/map-light.svg" alt="System map: sema-model-catalog sits in Tools. sema-cli and sema-client-core read this catalog. The JSON data has no runtime dependencies." width="100%">
</picture>

**Reading the map:** a request comes in from Clients and passes Signal, which allows it, asks you or denies it. Brain plans, reads and writes sessions and memory in Context, and acts through Env. The repositories under Tools serve every layer.

## What it is

Sema Agent works with the model you choose. This catalog is the reference data for that choice, and your own tools can read it too. For each provider, it lists the endpoint, the protocol, the name of the environment variable that holds the API key, and common models with their context window and output limit. It holds no keys and no prices.

Who reads which copy:

| Reader | Copy it uses |
|---|---|
| Your script or model picker | `dist/catalog.json`, which you download |
| `sema doctor`, the CLI's self-check, and clients built on [`@sema-agent/client-core`](https://sema-agent.com/packages/client-core/) | This file online first, then the last copy they cached, then the one bundled with them |
| The provider list in the Sema terminal | Always the one bundled with the terminal, so it can be older than this repository |

The catalog only describes models. Changing it doesn't change the models you already use. To connect a model in the terminal, run `sema model`. On the map, the catalog is under Tools, the repositories that help you build with Sema, configure it or check it.

## Quick start

The catalog itself needs no installation and no key. You need `curl` and [`jq`](https://jqlang.org/) (`brew install jq` or `sudo apt-get install jq`). Download the file and look up one provider with its first model:

```sh
curl -fsSL https://raw.githubusercontent.com/sema-agent/sema-model-catalog/main/dist/catalog.json -o catalog.json
jq '.providers[] | select(.id == "deepseek") | {baseUrl, api, authEnv, model: .models[0]}' catalog.json
```

You see the endpoint, the protocol, the name of the key variable and the model, with its context window and output limit in tokens:

```json
{
  "baseUrl": "https://api.deepseek.com/v1",
  "api": "openai-completions",
  "authEnv": "DEEPSEEK_API_KEY",
  "model": {
    "id": "deepseek-v4-pro",
    "contextWindow": 1000000,
    "maxTokens": 384000
  }
}
```

The values change over time. `api` is either `openai-completions` or `anthropic-messages`, the two protocols Sema speaks. If nothing is printed, the catalog has no provider with that ID. To list the IDs, run:

```sh
jq -r '.providers[].id' catalog.json
```

This reads the file only. It doesn't call the provider or test a key.

If GitHub is slow for you, use the mirror: `https://cdn.jsdelivr.net/gh/sema-agent/sema-model-catalog@main/dist/catalog.json`. To make `sema doctor` and `client-core` clients read your own copy, set `SEMA_CATALOG_SOURCES` to its HTTPS address, or to several separated by commas. Publish `catalog.sha256` next to the file. The `Catalog` line that `sema doctor` prints shows where the catalog came from:

```sh
export SEMA_CATALOG_SOURCES="https://models.example.com/catalog.json"
sema doctor
```

## What's inside

| Path | What it holds |
|---|---|
| `dist/catalog.json` | The file that everything reads: every provider in one document. [Every field, explained](https://sema-agent.com/models/catalog-format/) |
| `dist/catalog.sha256` | SHA-256 checksum of `dist/catalog.json`. It detects a damaged download, not tampering |
| `catalog/providers/<id>.json` | The same data, one file per provider, for review |
| `scripts/validate.mjs` | The checks that every change must pass |

## Documentation

- [Model catalog](https://sema-agent.com/models/): every provider, with its endpoint and protocol.
- [All models](https://sema-agent.com/models/all-models/): compare context windows and output limits.
- [Model catalog format](https://sema-agent.com/models/catalog-format/): field reference, source order, and how to host your own catalog.
- [Bring your own model endpoint](https://sema-agent.com/models/bring-your-own-model/): connect a provider that isn't listed.

## Development

You need Git and Node.js 22, but only to change the catalog. The checks use the same validator that Sema's clients use, which is part of `@sema-agent/client-core`:

```sh
git clone https://github.com/sema-agent/sema-model-catalog.git
cd sema-model-catalog
npm init -y
npm install @sema-agent/client-core
node scripts/validate.mjs
```

The last line is `catalog validate: all green`. Git ignores the files that `npm` creates here.

To change a provider:

1. Edit `catalog/providers/<id>.json` and make the same change in `dist/catalog.json`. **Compare the two yourself.** No script builds one from the other, and the checks only compare how many providers there are, so they stay green when the contents differ.
2. Write the new checksum:

   ```sh
   node -e 'const f=require("fs"),c=require("crypto");f.writeFileSync("dist/catalog.sha256",c.createHash("sha256").update(f.readFileSync("dist/catalog.json")).digest("hex")+"\n")'
   ```

3. Run `node scripts/validate.mjs` again and open a pull request.

A `baseUrl` must use `https`, except on `localhost` or `127.0.0.1`. Never add keys, client IDs or sign-in endpoints.

## Related repositories

<!-- repos-table:start -->

| Repository | Purpose | Distribution | Status |
| --- | --- | --- | --- |
| [sema](https://github.com/sema-agent/sema) | The front door to Sema Agent: its install scripts, roadmap and issue tracker. | Install scripts | Stable |
| [sema-cli](https://github.com/sema-agent/sema-cli) | The `sema` command: a coding agent in your terminal that reads code, edits files and runs commands, within rules you set. | `@sema-agent/cli` and its [companion packages](https://sema-agent.com/packages/) | Stable |
| [sema-core](https://github.com/sema-agent/sema-core) | The engine: a TypeScript library that runs an agent inside your own program. It calls the model, runs the tools and repeats. | `@sema-agent/core` and its [companion packages](https://sema-agent.com/packages/) | Stable |
| [sema-server](https://github.com/sema-agent/sema-server) | The service: the engine behind an HTTP API, so apps, scripts and whole teams can run agent tasks. | `@sema-agent/server` | Stable |
| [sema-sdk](https://github.com/sema-agent/sema-sdk) | A TypeScript client for the service: submit tasks, follow their progress and answer approval requests from your own backend. | `@sema-agent/sdk` | Stable |
| [sema-client-core](https://github.com/sema-agent/sema-client-core) | A library for building your own chat interface: it turns the service's events into messages, approval cards and screen updates. | `@sema-agent/client-core` | Stable |
| [sema-settings-schema](https://github.com/sema-agent/sema-settings-schema) | A library that checks Sema Agent's configuration files for mistakes before you deploy them. | `@sema-agent/settings-schema` | Stable |
| [sema-connectors](https://github.com/sema-agent/sema-connectors) | Connect agents to GitHub, Gitea and a browser through the Model Context Protocol (MCP), a standard way to give agents tools. | `@sema-agent/connectors` and its [companion packages](https://sema-agent.com/packages/) | Stable |
| [sema-deploy](https://github.com/sema-agent/sema-deploy) | Installer scripts for teams, not ready to use yet. For now, use the installer inside the service package, `@sema-agent/server`. | Shell scripts | Preview |
| [sema-web-admin](https://github.com/sema-agent/sema-web-admin) | The admin console: a self-hosted web page where a team manages its models, rules, members and running services. | Container image you build yourself; no public image registry yet | Stable |
| [sema-web-client](https://github.com/sema-agent/sema-web-client) | Use an agent from your browser: start tasks, follow the work and answer approval requests. | Web app you run from source; no public build yet | Preview |
| [sema-desktop](https://github.com/sema-agent/sema-desktop) | The desktop app for macOS and Windows: give an agent work in a window. It includes its own local engine. | Desktop app you build from source; no public download yet | Preview |
| [sema-computer-use](https://github.com/sema-agent/sema-computer-use) | The program that lets an agent read windows, click and type in the desktop apps on your computer. | Included in the desktop app | Preview |
| **[sema-model-catalog](https://github.com/sema-agent/sema-model-catalog)** | **One JSON file that lists model providers: their addresses, protocols and the limits of their models.** | **One file, `dist/catalog.json`** | **Stable** |
| [sema-test](https://github.com/sema-agent/sema-test) | Tests and benchmarks that run published releases the way a user would and check the results. | Scripts you run from source | Preview |
| [sema-websearch](https://github.com/sema-agent/sema-websearch) | Web search and page reading for agents, run on your own machine, with several search sources behind one program. | Program you build from source; no public download yet | Preview |

Stable: released for everyday use. Preview: usable, but it may change or lack a part. Coming soon: no code yet.

<!-- repos-table:end -->

## Security · License · Contributing

- **Security:** report vulnerabilities privately, as described in the [security policy](https://github.com/sema-agent/sema/blob/main/SECURITY.md).
- **License:** [MIT](LICENSE). You may use it for any purpose, including commercial products, as long as you keep the copyright and license notice. This covers the data and the scripts.
- **Contributing:** pull requests that correct links, model lists or limits are welcome here. Code contributions need a signed contributor license agreement (CLA). Maintainers review and add new providers, because people send their API keys to the addresses listed here. Read the [contributing guide](https://github.com/sema-agent/sema/blob/main/CONTRIBUTING.md) first. Report bugs and ask questions in the [main repository](https://github.com/sema-agent/sema/issues/new/choose).
