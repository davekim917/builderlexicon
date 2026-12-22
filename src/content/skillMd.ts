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
  '- Skip for simple, off-domain, or already-specific prompts.',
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
  '1. **Ground:** Call `ground_prompt({ request, concepts, maxTerms: 6 })` (or prompt `ground-and-rewrite`) to map vague asks to canonical slugs. When the prompt describes symptoms or business metaphors without jargon, pass `concepts` with 2–4 active technical mechanisms or failure modes inferred from the request and visible schema/files (omitting anything ruled out or off-domain). Results are candidates matched on wording: keep only terms whose definition fits, and drop the rest.',
  '2. **Fetch details only if needed:** the scaffold already carries each rule. For `implementationNotes`, `typicalValues`, or `antiPatterns`, make one `get_terms({ slugs })` call for the 2–4 load-bearing terms (not one `get_term` each), or use `search_terms`.',
  '3. **Rewrite adaptively:** Match the request and the terms you kept (`detectedDomains` is a hint): **Technical Spec** (engineering/data/AI), **Analysis Brief** (analytics/forecasting/marketing), **Product Brief** (PM), **Financial / Risk Memo** (finance/quant) or **Design / Creative Brief** (design).',
  '4. **Audit:** Call `audit_spec({ spec })` (or prompt `audit-and-harden`) before shipping to catch missing terms and anti-patterns.',
  '',
  '## Rules',
  '- Cite exact slugs and treat the `antiPatterns` of the terms you keep as hard constraints; complements meta-prompting harnesses (`pstack`) as the domain-grounding layer.',
  '- Keep lookups lean: never fetch over 8 full terms per task unless auditing a full architecture.',
  '- Built by Dave Kim · https://davekim.dev',
  '',
].join('\n');

export const SKILL_MD_PRODUCTION_ORIGIN = 'https://builderlexicon.com';
