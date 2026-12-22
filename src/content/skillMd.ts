import { LOOKUP_CONCEPTS, MAX_PICKS } from '../config/lookup';
import { domainsByDiscipline } from '../data/domains';

/**
 * Verbatim /SKILL.md for BuilderLexicon (builderlexicon.com). Per standing rule, the domain index
 * carries no term counts (they drift); agents call list_domains for live counts. The index is built
 * from DOMAINS grouped by discipline, one line per discipline, so new domains never cost /SKILL.md lines.
 * Served as-is; only the production origin is swapped on previews.
 */
export const SKILL_MD_TEMPLATE = [
  '---',
  'name: builderlexicon',
  'description: Look up exact data, analytics, ML, AI, and software engineering vocabulary plus product specs and agent anti-patterns from builderlexicon.com before designing, analyzing, or auditing work.',
  '---',
  '',
  '# BuilderLexicon (builderlexicon.com)',
  '',
  'Replace vague phrasing with exact practitioner vocabulary for pipelines, data models, metrics, experiments, forecasts, ML, AI agents, product specs, UIs, APIs, or distributed systems. **Never dump the catalog into context**; query on demand.',
  '',
  '## When to Trigger',
  '- Before designing SQL models, dbt DAGs, pipelines, data contracts, metrics, A/B tests, forecasts, ML, RAG, agents, frontends, APIs, or infra.',
  '- Before writing discovery plans, roadmaps, PR/FAQs, PMF checks, or AI/data product specs.',
  '- When a request is vague ("fix double counting", "predict churn", "make our warehouse AI-ready", "prevent double charges", "do we have PMF?").',
  '- Before shipping a spec, brief, PR, schema, or agent design.',
  '- Simple-looking requests count: a wrong default is easy to miss. Skip only mechanical edits and requests outside every domain below.',
  '',
  '## Connect',
  '- **Claude Code:** `claude mcp add --transport http builderlexicon https://builderlexicon.com/mcp`',
  '- **Cursor / Windsurf:** `{"mcpServers":{"builderlexicon":{"url":"https://builderlexicon.com/mcp"}}}`',
  '- **Codex / Grok Bot:** Streamable HTTP URL `https://builderlexicon.com/mcp`',
  '- **REST:** `GET https://builderlexicon.com/api/terms.json?q=<query>&limit=10` · `GET /api/terms/<slug>.json`',
  '- **CLI:** `curl -fsSL https://builderlexicon.com/cli/builderlexicon.mjs -o builderlexicon.mjs && node builderlexicon.mjs ground "<request>"`',
  '',
  '## Domain Index',
  ...domainsByDiscipline().map((g) => `- **${g.discipline.label}:** ${g.domains.map((d) => `\`${d.id}\``).join(', ')}`),
  '',
  'Need live term counts? Call `list_domains`.',
  '',
  '## Ground -> Rewrite -> Audit Loop',
  `1. **Ground:** Call \`ground_prompt({ concepts })\` with the ${LOOKUP_CONCEPTS} patterns, failure modes or methods an expert would raise, by their standard names. It returns the closest terms, each with its meaning, what to do and what to avoid. Pick 0-${MAX_PICKS}, judging by meaning rather than shared words. Keep a pick only if you can say which part of the request it describes and what you would build or check differently. Hold the work to your picks and ignore the other terms. If none fit, carry on without them.`,
  '2. **Fetch (only if you need more):** One `get_terms({ slugs })` call (not one `get_term` each) gives the full records of your picks, with `implementationNotes`, `typicalValues` and `antiPatterns`. Already know the word? Use `search_terms`.',
  '3. **Rewrite adaptively:** Match the request and your picks: **Technical Spec** (engineering/data/AI), **Analysis Brief** (analytics/forecasting/marketing), **Product Brief** (PM), **Financial / Risk Memo** (finance/quant) or **Design / Creative Brief** (design).',
  '4. **Audit (optional):** Call `audit_spec({ spec })` (or prompt `audit-and-harden`) on a finished draft for a keyword check. Verify what it flags.',
  '',
  '## Rules',
  '- Cite exact slugs and treat what your picks say to do and avoid as hard constraints; complements meta-prompting harnesses (`pstack`) as the domain-grounding layer.',
  '- Keep lookups lean: never fetch over 8 full terms per task unless auditing a full architecture.',
  '- Built by Dave Kim · https://davekim.dev',
  '',
].join('\n');

export const SKILL_MD_PRODUCTION_ORIGIN = 'https://builderlexicon.com';
