---
name: builderlexicon
description: Look up exact data, analytics, ML, AI, and software engineering vocabulary plus product specs and agent anti-patterns from builderlexicon.com before designing, analyzing, or auditing work.
---

# BuilderLexicon (builderlexicon.com)

Replace vague phrasing with exact practitioner vocabulary for pipelines, data models, metrics, experiments, forecasts, ML, AI agents, product specs, UIs, APIs, or distributed systems. **Never dump the catalog into context**; query on demand.

## When to Trigger
- Before designing SQL models, dbt DAGs, pipelines, data contracts, metrics, A/B tests, forecasts, ML, RAG, agents, frontends, APIs, or infra.
- Before writing discovery plans, roadmaps, PR/FAQs, PMF checks, or AI/data product specs.
- When a request is vague ("fix double counting", "predict churn", "make our warehouse AI-ready", "prevent double charges", "do we have PMF?").
- Before shipping a spec, brief, PR, schema, or agent design.
- Skip for simple, off-domain, or already-specific prompts.

## Connect
- **Claude Code:** `claude mcp add --transport http builderlexicon https://builderlexicon.com/mcp`
- **Cursor / Windsurf:** `{"mcpServers":{"builderlexicon":{"url":"https://builderlexicon.com/mcp"}}}`
- **Codex / Grok Bot:** Streamable HTTP URL `https://builderlexicon.com/mcp`
- **REST:** `GET https://builderlexicon.com/api/terms.json?q=<query>&limit=10` · `GET /api/terms/<slug>.json`
- **CLI:** `curl -fsSL https://builderlexicon.com/cli/builderlexicon.mjs -o builderlexicon.mjs && node builderlexicon.mjs ground "<request>"`

## Domain Index
- **AI, Agents & ML:** `machine-learning-deep-learning`, `ai-engineering-llms`, `agentic-systems-evals`, `ontology-knowledge-graphs`
- **Software, Systems & Security:** `frontend-ui-engineering`, `backend-apis-architecture`, `systems-design-infra`, `security-appsec`, `game-dev-graphics`
- **Product & Design:** `product-management`, `ui-ux-design`, `ai-image-video-generation`, `motion-visual-design`
- **Data & Analytics:** `data-engineering`, `data-modeling-architecture`, `analytics-engineering`, `data-governance-contracts-quality`, `statistics-experimentation-causal`, `forecasting-time-series`, `product-behavior-analytics`, `customer-segmentation-churn-clv`, `ecommerce-retail-marketing-analytics`, `data-visualization`
- **Finance & Quant:** `financial-analysis-investing`, `algorithmic-quant-trading`

Need live term counts? Call `list_domains`.

## Ground -> Rewrite -> Audit Loop
1. **Ground:** Call `ground_prompt({ request, concepts, maxTerms: 6 })` (or prompt `ground-and-rewrite`) to map vague asks to canonical slugs. When the prompt describes symptoms or business metaphors without jargon, pass `concepts` with 2–4 active technical mechanisms or failure modes inferred from the request and visible schema/files (omitting anything ruled out or off-domain). Results are candidates matched on wording: keep only terms whose definition fits, and drop the rest.
2. **Fetch details only if needed:** the scaffold already carries each rule. For `implementationNotes`, `typicalValues`, or `antiPatterns`, make one `get_terms({ slugs })` call for the 2–4 load-bearing terms (not one `get_term` each), or use `search_terms`.
3. **Rewrite adaptively:** Match the request and the terms you kept (`detectedDomains` is a hint): **Technical Spec** (engineering/data/AI), **Analysis Brief** (analytics/forecasting/marketing), **Product Brief** (PM), **Financial / Risk Memo** (finance/quant) or **Design / Creative Brief** (design).
4. **Audit:** Call `audit_spec({ spec })` (or prompt `audit-and-harden`) before shipping to catch missing terms and anti-patterns.

## Rules
- Cite exact slugs and treat the `antiPatterns` of the terms you keep as hard constraints; complements meta-prompting harnesses (`pstack`) as the domain-grounding layer.
- Keep lookups lean: never fetch over 8 full terms per task unless auditing a full architecture.
- Built by Dave Kim · https://davekim.dev
