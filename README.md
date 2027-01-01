# BuilderLexicon

**Builder terms, shown live. For you and your agent.** A free reference for the words that specialists use: data, AI, software, security, product, design, finance and game development. Each term has a plain-English definition, a small interactive demo of what goes wrong and what fixes it, typical values, implementation notes, and the mistakes coding agents tend to make.

Read it at <https://builderlexicon.com>, or connect your agent and let it look terms up while it works. No key, no sign-up.

[![The BuilderLexicon fanout join demo: one order totals 300 instead of 100 after a join](static/og.png)](https://builderlexicon.com/terms/fanout-join)

## Why I built this

In December 2026 Lauren Tan (`poteto`) and Thariq Shihipar [joined xQc on stream](https://www.youtube.com/watch?v=a-r0b7G6d6I) to help build a game with AI. One of Tan's tips was to learn the words game developers use, as in read a dictionary. xQc wanted a translator that would turn rambling into the right terms.

The same gap exists in data and AI work, which is my field. It is hard to ask for the right fix for doubled revenue if you have never heard of a *fanout join*. BuilderLexicon is the dictionary, plus a lookup your agent can call. The people named above inspired it and have no part in it.

It covers domain vocabulary. For process (scoping, planning, review), pair it with a workflow harness such as `pstack`.

## Connect an agent

```sh
claude mcp add --transport http builderlexicon https://builderlexicon.com/mcp
codex mcp add builderlexicon --url https://builderlexicon.com/mcp
```

Cursor (`.cursor/mcp.json`): `{ "mcpServers": { "builderlexicon": { "url": "https://builderlexicon.com/mcp" } } }`

- **MCP tools** (deterministic, read-only, no key): `list_domains`, `search_terms`, `get_term`, `get_terms` (up to 5 slugs per call), `ground_prompt`, `audit_spec` (legacy aliases `reframe_request` and `sharpen_spec` remain supported).
- **How `ground_prompt` works:** your agent names a few concepts an expert would raise, such as "join fanout" or "idempotency key". The index returns up to 15 of the closest terms, each with its meaning, what to do and what to avoid. Your agent picks the ones that fit, or none, and treats what they say to do and avoid as constraints. `get_terms` has the full records if it needs more detail. No model runs on the server, and your agent does not have to send the request itself. The CLI and the `ground-and-rewrite` prompt pass the request instead and match on keywords, which compares wording rather than meaning.
- **Website box:** a visitor has no agent, so a small model (GPT-6 Luna, through a Cloudflare AI Gateway) names the concepts and picks from the same short list (`src/lib/siteMatcher.ts`). Change the model with `MATCH_MODEL` in `wrangler.jsonc`; the notes there say what else a new provider needs. Over a rate limit (one per network address, one for all visitors at a Cloudflare location), past the gateway's daily or monthly spending cap, or when the model fails, the box falls back to keyword matching and says so. The gateway keeps no logs or cached replies, and OpenAI is asked not to store them, but its API may keep text to monitor abuse, normally for up to 30 days.
- **MCP prompts** (adaptive Layer 2 synthesis on your LLM, $0 server LLM cost): `ground-and-rewrite` (adapts to a Technical Spec, Analysis / Decision Brief, Product / Discovery Brief, Financial / Risk Memo or Design / Creative Brief) and `audit-and-harden`.

### Make your agent use it automatically

On connect, the server tells your agent to call `ground_prompt` before planning, building or analyzing. We tested that with only the MCP server configured (no rules, skills or plugins): a plain-English analytics prompt, three runs per client, every client below except Cursor.

- **Claude Code, Codex, OpenCode:** called it in every run. No extra rule needed.
- **Antigravity (`agy`):** called it in every run as the only MCP server, but had to read the tool files from disk first, which costs extra turns. Install the [plugin](#install-as-a-plugin) instead: it loads `ground_prompt` up front and adds the rule to every session. To do it by hand, add `"tools": { "ground_prompt": { "eager": true } }` to the server's entry in `mcp_config.json` and put the rule below in `AGENTS.md`.
- **Cursor:** not tested. If it does not call `ground_prompt` on its own, put the rule below in `AGENTS.md`, or in `.cursor/rules/builderlexicon.mdc` with `alwaysApply: true` in the frontmatter.

```text
Before planning, building or analyzing, call `ground_prompt` on the `builderlexicon` MCP server.
```

## Install as a plugin

The repo root is a plugin for Claude Code, Codex, agy and OpenCode v2. Each one installs the `builderlexicon` skill (`skills/builderlexicon/SKILL.md`, the same text as `/SKILL.md`) and the remote MCP server `https://builderlexicon.com/mcp`. No key, no sign-up.

**Claude Code**

```text
/plugin marketplace add davekim917/builderlexicon
/plugin install builderlexicon@davekim917-builderlexicon
```

Updates: turn on auto-update for the marketplace in `/plugin`, or refresh manually with `/plugin marketplace update davekim917-builderlexicon` and then `/plugin update builderlexicon@davekim917-builderlexicon`.

**Codex**

```sh
codex plugin marketplace add davekim917/builderlexicon --ref main
codex plugin add builderlexicon@davekim917-builderlexicon
```

Updates: `codex plugin marketplace upgrade davekim917-builderlexicon` refreshes the marketplace snapshot; re-run `codex plugin add builderlexicon@davekim917-builderlexicon` to update an installed copy.

**agy (Antigravity CLI)**

```sh
agy plugin install https://github.com/davekim917/builderlexicon
```

agy installs a copy, so re-run the command to update. It loads the MCP server from `mcp_config.json`, with `ground_prompt` ready to call, and `rules/AGENTS.md` in every session, so the agent looks terms up without being asked.

**OpenCode v2**: add the plugin to `opencode.json(c)`. Following `#main` makes OpenCode check for updates at startup and every 24 hours.

```json
{ "plugins": ["github:davekim917/builderlexicon#main::path:opencode/builderlexicon"] }
```

The plugin (`opencode/builderlexicon/index.js`, no dependencies) registers the MCP server and the skill. It leaves alone any `builderlexicon` server or skill you have already configured.

**Maintainers:** `src/content/skillMd.ts` is the source of truth for the skill. After editing it, run `npm run plugin:sync-skill` and commit both copies (`skills/` and `opencode/builderlexicon/`). `npm run plugin:check` and `npm run ci:check` fail if either copy drifts. Bump `version` in every plugin manifest and marketplace together; `tests/plugin.test.ts` enforces that.

## Surfaces

| Route | What |
| --- | --- |
| `/`, `/domains/:slug`, `/letters/:letter`, `/terms/:slug`, `/credits` | SSR pages with Schema.org `DefinedTermSet` / `DefinedTerm` JSON-LD. `/?q=<text>` lists search results and `/saved` the visitor's saved terms; both are filled in by the browser. Older `/?domain=<id>` and `/?studio=<slug>` links redirect to the topic or term |
| `/api/domains.json` | every domain with live term counts, its `discipline` and `spotlight` flag |
| `/api/search-index.json` | packed client index (`format: 2`: `{ format, version, count, domains, voices, rows, syn }`, decoded by `unpackClientIndex` in `src/lib/search/clientIndex.ts` into `{ s, t, a, d, v, sh }` entries; gzip budget < 120 KiB); the same index the browser bundles |
| `/api/terms.json` (alias `/api/terms`) | `?q=`, `?domain=`, `?limit=` (default 50), `?offset=`, `?format=json\|text` (truncated text pages end with a `# Showing a-b of N (pass ?offset=…&limit=…)` line) |
| `/api/terms/:slug.json` | one full term (incl. `demoConfig`, resolved `promptRule` / `promptAvoid`); 404 includes suggestions |
| `/api/ground.json` | `POST { "request": "...", "maxTerms": 6 }` (or `GET ?q=`) — deterministic prompt grounding + detected brief shape |
| `/SKILL.md` (`/skill.md` → 301) | slim agent skill with the domain index and ground -> rewrite -> audit loop, no term counts (≤ 60 lines, CI-gated; CI also rejects hardcoded term counts in agent-readable text and static UI copy) |
| `/cli/builderlexicon.mjs` | `node builderlexicon.mjs search\|get\|domains\|ground\|audit [--json]` (legacy aliases `reframe\|sharpen` supported); the same source (`src/lib/cliSource.ts`) is the npm package in `packages/cli/` (`npm run cli:sync` regenerates its bin; `ci:check` fails on drift) |
| `POST /mcp` | MCP Streamable HTTP (JSON responses, stateless; tools + prompts) |

Links are built from the request origin, except that `*.workers.dev` previews link to `BRAND.productionOrigin`. Brand, domain and author links live in `src/config/brand.ts`.

> **Search index `format: 2` migration:** `/api/search-index.json` now serves a packed payload (`{ format: 2, version, count, domains, voices, rows, syn }`) instead of the v1 `entries` array to keep the wire response under the 120 KiB gzip budget as the catalog grows. Decode it back to `{ s, t, a, d, v, sh }` entries with `unpackClientIndex` from `src/lib/search/clientIndex.ts`, or query `/api/terms.json` for unpacked JSON objects directly.

## Source of truth

- `src/data/types.ts` + `src/data/schema.ts`: `LexiconTerm`, `VoiceLineage`, the 14-archetype `DemoConfig` union and its Zod mirror (with engine-id refinements)
- `src/data/domains.ts`, `src/data/voices.ts`: the discipline and domain registries (accent tokens, canonical voices, discipline, `spotlight` flag, rewrite `synthesisMode`) and the voice registry (primary domain + descriptor)
- `src/data/domains/<domain>.ts`: terms per domain, aggregated by `src/data/terms.ts` (plus slug aliases)
- `src/data/catalog.ts`: the slug plan (v2 spec §6 + v3 spec §3.3 rows, then hand-authored rows for post-v3 domains: domain, voice tag, archetype) every live term must match
- `src/data/synonyms.ts`, `src/data/auditRules.ts`: symptom map, concept rules and anti-pattern signatures
- `scripts/build-index.ts`: validates all terms, compiles the BM25F index (`src/generated/lexiconIndex.ts`) and the compact client index (`src/generated/searchIndex.ts`, served at `/api/search-index.json`)
- Browser data flow: `src/app/catalog.ts` (compact index → lists and search), `src/app/termStore.ts` (full records for a term's page and for prompts built from saved terms); `src/client.tsx` must never import `src/data/terms.ts` (test + CI guarded)
- `src/components/demos/`: `DemoRenderer` + 14 archetypes (`archetypes/`) over pure engines (`engines/`); `fixtures.ts` holds the spec §3 sample configs
- `src/lib/lexicon.ts` (search, reframe, sharpen, JSON-LD, SKILL.md, CLI), `src/router.ts`, `src/worker.ts`, `src/mcp/server.ts`

## MCP usage counts

Each JSON-RPC message sent to `/mcp` adds one row to the Workers Analytics Engine dataset `builderlexicon_mcp_usage` (`src/mcp/usage.ts`). Cloudflare keeps rows for three months.

| Column | Value |
| --- | --- |
| `timestamp` | set by Cloudflare, UTC |
| `index1` | client: a fixed label such as `claude-code`, `cursor` or `codex`; `other` for anything unrecognized, `unknown` when the client sent no name |
| `blob1` | MCP method, or `other` if it is not a known one |
| `blob2` | tool name on `tools/call` (legacy aliases count as the current tool, unrecognized names as `unknown`); empty on every other method |
| `_sample_interval` | set by Cloudflare: how many messages the row stands for |

Nothing else is stored: no IP address, User-Agent, client-supplied name, request ID, argument, prompt or result. `initialize` reads the client from `clientInfo.name`, then the User-Agent. Every other method has only the User-Agent, so a client that sends a generic one shows up by name on `initialize` and as `other` on its tool calls.

Rows count messages received, including tool calls rejected for bad arguments. Requests refused before their messages are read (invalid JSON, unsupported protocol version) are not counted, nor are messages past the 250th in one batch. If the binding is missing or a write fails, the MCP request still succeeds and goes uncounted.

Weekly tool calls per tool and client (weeks run Sunday to Saturday, UTC; the current week is partial):

```sql
SELECT
  toStartOfWeek(timestamp) AS week,
  blob2 AS tool,
  index1 AS client,
  SUM(_sample_interval) AS calls
FROM builderlexicon_mcp_usage
WHERE blob1 = 'tools/call'
GROUP BY week, tool, client
ORDER BY week DESC, calls DESC
```

- Per tool or per client only: drop the other column from `SELECT` and `GROUP BY`.
- Daily: use `toStartOfDay(timestamp) AS day` in place of `week`.
- All traffic, including `initialize` and `tools/list`: drop the `WHERE` line and select `blob1 AS method` in place of `tool`.

To run it, ask an agent connected to the Cloudflare MCP server to call its `execute` tool with the code below. The account needs Account Analytics read access. The table does not exist until the first message is counted.

```js
async () =>
  cloudflare.request({
    method: 'POST',
    path: `/accounts/${accountId}/analytics_engine/sql`,
    headers: { 'Content-Type': 'text/plain' },
    body: `<the SQL above>`,
  })
```

## Develop

```sh
npm install
npm run typecheck
npm test
npm run build      # search index → vite client → Workers Static Assets (dist/client) → esbuild → dist/worker.js
npm run ci:check   # build + scripts/ci-guards.mjs: every published slug still opens (scripts/published-slugs.json), archetypes, voice taxonomy, SKILL.md, index/SSR budgets, guardrails, client bundle
npm run dev        # build + wrangler dev on :8787
```

`npm run build` produces one self-contained ES module, `dist/worker.js`. The client JS/CSS is inlined, so `wrangler deploy` and a direct Workers API upload both work with no separate asset step. On a fresh clone, typecheck and tests use a stub bundle. The Worker answers `/assets/*` with 503 while that stub is in place, and the worker build refuses to ship it.

## Deploy

Merging to `main` deploys `builderlexicon.com` through Cloudflare Workers Builds. To run your own copy, set `domain` and `productionOrigin` in `src/config/brand.ts` to your address, replace or remove the `routes` block in `wrangler.jsonc`, then:

```sh
npx wrangler login
npm run deploy     # build + wrangler deploy
```
