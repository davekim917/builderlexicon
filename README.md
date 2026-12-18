# DataLexicon

**Every data & AI term, shown live.** 35 data & AI terms across 5 domains, each with a plain-English definition, an interactive micro-demo, typical values, implementation notes and the anti-patterns agents fall into. Ships as one Cloudflare Worker that serves the site, a REST API, `SKILL.md`, a zero-dependency CLI and a remote MCP server.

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
| `/`, `/terms/:slug` | SSR pages with Schema.org `DefinedTermSet` / `DefinedTerm` JSON-LD; `/?studio=<slug>` opens the Live Studio drawer |
| `/api/domains.json` | domains + term counts |
| `/api/terms.json` | `?domain=`, `?q=`, `?format=text` |
| `/api/terms/:slug.json` | one term; 404 includes suggestions |
| `/SKILL.md` (`/skill.md` → 301) | agent skill, `name: datalexicon` |
| `/cli/datalexicon.mjs` | `node datalexicon.mjs search|get|domains|reframe|sharpen [--json]` |
| `POST /mcp` | MCP Streamable HTTP (JSON responses, stateless) |

All links are built from the request origin, so `*.workers.dev` previews self-reference correctly. Brand, domain and author links live in `src/config/brand.ts`.

## Source of truth

- `src/data/domains.ts`: 5 domains and their accent tokens
- `src/data/terms.ts`: all 35 terms, plus slug aliases
- `src/data/auditRules.ts`: concept → required-term rules used by `sharpen_spec`
- `src/lib/lexicon.ts`: search, `reframeRequest`, `sharpenSpec`, JSON-LD, SKILL.md, CLI, Prompt Builder
- `src/components/demos/`: one interactive demo per term; each exports a pure `model()` plus its view
- `src/router.ts` (routes), `src/worker.ts` (entry; default export only), `src/mcp/server.ts`

## Develop

```sh
npm install
npm run typecheck
npm test
npm run build      # vite client → inlined into src/generated/clientBundle.ts → esbuild → dist/worker.js
npm run dev        # build + wrangler dev on :8787
```

`npm run build` produces one self-contained ES module, `dist/worker.js`. The client JS/CSS is inlined, so `wrangler deploy` and a direct Workers API upload both work with no separate asset step. On a fresh clone, typecheck and tests use a stub bundle. The Worker answers `/assets/*` with 503 while that stub is in place, and the worker build refuses to ship it.

## Deploy

```sh
npx wrangler login
npm run deploy     # build + wrangler deploy (workers.dev)
```

To serve the custom domain, add the `datalexicon.dev` zone to the same Cloudflare account. Then uncomment the `routes` custom-domain entry in `wrangler.jsonc` and deploy again.
