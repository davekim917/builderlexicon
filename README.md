# BuilderLexicon

**Every builder term, shown live.** Every domain is wired end-to-end on 14 parameterized demo archetypes, each term with voice lineage, typical values, implementation notes and the anti-patterns agents fall into. The live catalog runs from data engineering and modeling through statistics, forecasting, ML, LLMs, agentic evals, product analytics, customer value, e-commerce and product management, plus frontend, backend and systems engineering. Ships as one Cloudflare Worker that serves the site, a REST API, `SKILL.md`, a zero-dependency CLI and a remote MCP server.

Production: <https://builderlexicon.com>

## Connect an agent

```sh
claude mcp add --transport http builderlexicon https://builderlexicon.com/mcp
codex mcp add builderlexicon --url https://builderlexicon.com/mcp
```

Cursor (`.cursor/mcp.json`): `{ "mcpServers": { "builderlexicon": { "url": "https://builderlexicon.com/mcp" } } }`

MCP tools (deterministic, read-only, no key): `list_domains`, `search_terms`, `get_term`, `reframe_request`, `sharpen_spec`.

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

agy installs a copy, so re-run the command to update. It loads the MCP server from `mcp_config.json`.

**OpenCode v2**: add the plugin to `opencode.json(c)`. Following `#main` makes OpenCode check for updates at startup and every 24 hours.

```json
{ "plugins": ["github:davekim917/builderlexicon#main::path:opencode/builderlexicon"] }
```

The plugin (`opencode/builderlexicon/index.js`, no dependencies) registers the MCP server and the skill. It leaves alone any `builderlexicon` server or skill you have already configured.

**Maintainers:** `src/content/skillMd.ts` is the source of truth for the skill. After editing it, run `npm run plugin:sync-skill` and commit both copies (`skills/` and `opencode/builderlexicon/`). `npm run plugin:check` and `npm run ci:check` fail if either copy drifts. Bump `version` in every plugin manifest and marketplace together; `tests/plugin.test.ts` enforces that.

## Surfaces

| Route | What |
| --- | --- |
| `/`, `/domains/:slug`, `/terms/:slug` | SSR pages with Schema.org `DefinedTermSet` / `DefinedTerm` JSON-LD; `/?studio=<slug>` opens the Live Studio drawer; `/?domain=<id>&voice=<id>` (and `/domains/:slug?voice=<id>`) server-render filtered views; the grid renders 36 cards, then "Show more terms"; ⌘K quick search |
| `/api/domains.json` | every domain with live term counts and canonical voices |
| `/api/search-index.json` | compact client index: `{ version, count, entries: [{ s, t, a, d, v, sh }], syn }` (gzip budget < 120 KiB); the browser's only catalog source |
| `/api/terms.json` (alias `/api/terms`) | `?q=`, `?domain=`, `?voice=`, `?limit=` (default 50), `?offset=`, `?format=json\|text` (truncated text pages end with a `# Showing a-b of N (pass ?offset=…&limit=…)` line) |
| `/api/terms/:slug.json` | one full term (incl. `demoConfig`, resolved `promptRule` / `promptAvoid`); 404 includes suggestions |
| `/SKILL.md` (`/skill.md` → 301) | slim agent skill with the domain index and lookup loop, no term counts (≤ 60 lines, CI-gated; CI also rejects hardcoded term counts in agent-readable text and static UI copy) |
| `/cli/builderlexicon.mjs` | `node builderlexicon.mjs search|get|domains|reframe|sharpen [--json]`; the same source (`src/lib/cliSource.ts`) is the npm package in `packages/cli/` (`npm run cli:sync` regenerates its bin; `ci:check` fails on drift) |
| `POST /mcp` | MCP Streamable HTTP (JSON responses, stateless) |

All links are built from the request origin, so `*.workers.dev` previews self-reference correctly. Brand, domain and author links live in `src/config/brand.ts`.

## Source of truth

- `src/data/types.ts` + `src/data/schema.ts`: `LexiconTerm`, `VoiceLineage`, the 14-archetype `DemoConfig` union and its Zod mirror (with engine-id refinements)
- `src/data/domains.ts`, `src/data/voices.ts`: the domain registry (accent tokens, canonical voices) and the voice registry (primary domain + descriptor for the grouped Voice filter)
- `src/data/domains/<domain>.ts`: terms per domain, aggregated by `src/data/terms.ts` (plus slug aliases)
- `src/data/catalog.ts`: the slug plan (v2 spec §6 + v3 spec §3.3 rows, then hand-authored rows for post-v3 domains: domain, voice tag, archetype) every live term must match
- `src/data/synonyms.ts`, `src/data/auditRules.ts`: symptom map, concept rules and anti-pattern signatures
- `scripts/build-index.ts`: validates all terms, compiles the BM25F index (`src/generated/lexiconIndex.ts`) and the compact client index (`src/generated/searchIndex.ts`, served at `/api/search-index.json`)
- Browser data flow: `src/app/catalog.ts` (compact index → cards, filters, voice counts), `src/app/termStore.ts` (full records seeded by SSR or fetched per slug), `src/lib/voiceFilter.ts` (Domain × Voice rules); `src/client.tsx` must never import `src/data/terms.ts` (test + CI guarded)
- `src/components/demos/`: `DemoRenderer` + 14 archetypes (`archetypes/`) over pure engines (`engines/`); `fixtures.ts` holds the spec §3 sample configs
- `src/lib/lexicon.ts` (search, reframe, sharpen, JSON-LD, SKILL.md, CLI), `src/router.ts`, `src/worker.ts`, `src/mcp/server.ts`

## Develop

```sh
npm install
npm run typecheck
npm test
npm run build      # search index → vite client → Workers Static Assets (dist/client) → esbuild → dist/worker.js
npm run ci:check   # build + scripts/ci-guards.mjs: slugs vs scripts/v2-slugs.json, archetypes, voice taxonomy, SKILL.md, index/SSR budgets, guardrails, client bundle
npm run dev        # build + wrangler dev on :8787
```

`npm run build` produces one self-contained ES module, `dist/worker.js`. The client JS/CSS is inlined, so `wrangler deploy` and a direct Workers API upload both work with no separate asset step. On a fresh clone, typecheck and tests use a stub bundle. The Worker answers `/assets/*` with 503 while that stub is in place, and the worker build refuses to ship it.

## Deploy

```sh
npx wrangler login
npm run deploy     # build + wrangler deploy (workers.dev)
```

To serve the custom domain, add the `builderlexicon.com` zone to the same Cloudflare account. Then uncomment the `routes` custom-domain entry in `wrangler.jsonc` and deploy again.
