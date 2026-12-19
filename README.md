# DataLexicon

**Every data & AI term, shown live.** v2: 12 domains wired end-to-end on 14 parameterized demo archetypes, each term with voice lineage, typical values, implementation notes and the anti-patterns agents fall into. Batch 1 migrated the 35 v1 terms; Batch 2 completed the Core Data Stack (Data Engineering, Data Modeling & Architecture, Analytics Engineering: 32 each, 118 live). Batches 3–5 author the rest of the 384-term catalog (`src/data/catalog.ts`). Ships as one Cloudflare Worker that serves the site, a REST API, `SKILL.md`, a zero-dependency CLI and a remote MCP server.

Production: <https://datalexicon.dev>

## Connect an agent

```sh
claude mcp add --transport http datalexicon https://datalexicon.dev/mcp
codex mcp add datalexicon --url https://datalexicon.dev/mcp
```

Cursor (`.cursor/mcp.json`): `{ "mcpServers": { "datalexicon": { "url": "https://datalexicon.dev/mcp" } } }`

MCP tools (deterministic, read-only, no key): `list_domains`, `search_terms`, `get_term`, `reframe_request`, `sharpen_spec`.

## Surfaces

| Route | What |
| --- | --- |
| `/`, `/domains/:slug`, `/terms/:slug` | SSR pages with Schema.org `DefinedTermSet` / `DefinedTerm` JSON-LD; `/?studio=<slug>` opens the Live Studio drawer; ⌘K quick search |
| `/api/domains.json` | 12 domains, term counts, canonical voices |
| `/api/terms.json` | `?q=`, `?domain=`, `?voice=`, `?limit=` (default 50), `?offset=`, `?format=json\|text` |
| `/api/terms/:slug.json` | one term; 404 includes suggestions |
| `/SKILL.md` (`/skill.md` → 301) | verbatim spec §4 skill (≤ 60 lines, CI-gated) |
| `/cli/datalexicon.mjs` | `node datalexicon.mjs search|get|domains|reframe|sharpen [--json]` |
| `POST /mcp` | MCP Streamable HTTP (JSON responses, stateless) |

All links are built from the request origin, so `*.workers.dev` previews self-reference correctly. Brand, domain and author links live in `src/config/brand.ts`.

## Source of truth

- `src/data/types.ts` + `src/data/schema.ts`: `LexiconTerm`, `VoiceLineage`, the 14-archetype `DemoConfig` union and its Zod mirror (with engine-id refinements)
- `src/data/domains.ts`, `src/data/voices.ts`: 12 domains (accent tokens, canonical voices) and the 15-voice registry
- `src/data/domains/<domain>.ts`: terms per domain, aggregated by `src/data/terms.ts` (plus slug aliases)
- `src/data/catalog.ts`: the 384-slug spec §6 plan (domain, voice tag, archetype) every live term must match
- `src/data/synonyms.ts`, `src/data/auditRules.ts`: symptom map, concept rules and anti-pattern signatures
- `scripts/build-index.ts`: validates all terms, compiles the BM25F index (`src/generated/lexiconIndex.ts`) and the client Cmd+K index (`src/generated/searchIndex.ts`)
- `src/components/demos/`: `DemoRenderer` + 14 archetypes (`archetypes/`) over pure engines (`engines/`); `fixtures.ts` holds the spec §3 sample configs
- `src/lib/lexicon.ts` (search, reframe, sharpen, JSON-LD, SKILL.md, CLI), `src/router.ts`, `src/worker.ts`, `src/mcp/server.ts`

## Develop

```sh
npm install
npm run typecheck
npm test
npm run build      # search index → vite client → inlined into src/generated/clientBundle.ts → esbuild → dist/worker.js
npm run dev        # build + wrangler dev on :8787
```

`npm run build` produces one self-contained ES module, `dist/worker.js`. The client JS/CSS is inlined, so `wrangler deploy` and a direct Workers API upload both work with no separate asset step. On a fresh clone, typecheck and tests use a stub bundle. The Worker answers `/assets/*` with 503 while that stub is in place, and the worker build refuses to ship it.

## Deploy

```sh
npx wrangler login
npm run deploy     # build + wrangler deploy (workers.dev)
```

To serve the custom domain, add the `datalexicon.dev` zone to the same Cloudflare account. Then uncomment the `routes` custom-domain entry in `wrangler.jsonc` and deploy again.
