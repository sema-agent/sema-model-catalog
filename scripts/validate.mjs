#!/usr/bin/env node
// Validates dist/catalog.json with the EXACT validator sema clients run
// (@sema-agent/client-core validateOnlineCatalog — single source of truth:
// whatever clients would reject, CI rejects first), plus repo invariants.
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { validateOnlineCatalog } from '@sema-agent/client-core'

let failed = false
const fail = (m) => { failed = true; console.error(`FAIL ${m}`) }

const body = readFileSync('dist/catalog.json', 'utf8')
const doc = JSON.parse(body)

// 1) the client validator itself
const v = validateOnlineCatalog(doc)
if (!v.ok) fail(`client validator rejected the catalog: ${v.reason} ${v.detail ?? ''}`)
else console.log(`ok  client validator accepted ${doc.providers.length} providers`)

// 2) repo invariants
for (const p of doc.providers) {
  // https required for REMOTE hosts; http is legal only for local inference gateways
  // (ollama/lmstudio/vllm/... ship on http://localhost — rejecting them would make the
  // online catalog STRICTLY POORER than the bundled fallback, a silent regression).
  if (!/^https:\/\//.test(p.baseUrl) && !/^http:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(p.baseUrl))
    fail(`${p.id}: baseUrl must be https (http allowed only for localhost gateways)`)
  if (!/^[a-z0-9-]+$/.test(p.id)) fail(`${p.id}: id must be /^[a-z0-9-]+$/`)
  if (p.deviceAuth) {
    const keys = Object.keys(p.deviceAuth)
    for (const k of keys) if (!['kind', 'docsUrl'].includes(k))
      fail(`${p.id}: deviceAuth may only carry kind/docsUrl (no client IDs or endpoints in the catalog)`)
  }
  for (const m of p.models ?? [])
    if (!(m.maxTokens > 0 && m.contextWindow > 0 && m.maxTokens <= m.contextWindow))
      fail(`${p.id}/${m.id}: need 0 < maxTokens <= contextWindow`)
}
const ids = doc.providers.map((p) => p.id)
if (new Set(ids).size !== ids.length) fail('duplicate provider ids')

// 3) per-provider files match the aggregate
const files = readdirSync('catalog/providers').filter((f) => f.endsWith('.json'))
if (files.length !== doc.providers.length)
  fail(`catalog/providers has ${files.length} files but dist aggregates ${doc.providers.length}`)

// 4) sha sidecar
const sha = readFileSync('dist/catalog.sha256', 'utf8').trim()
const real = createHash('sha256').update(body).digest('hex')
if (sha !== real) fail('dist/catalog.sha256 does not match dist/catalog.json')
else console.log('ok  sha256 sidecar matches')

if (failed) process.exit(1)
console.log('catalog validate: all green')
