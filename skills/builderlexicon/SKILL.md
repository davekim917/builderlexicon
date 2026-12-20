---
name: builderlexicon
description: Look up exact data, analytics, ML, AI, and software engineering vocabulary, interactive specs, and agent anti-patterns from builderlexicon.com before designing, building, or auditing data, AI, or full-stack work.
---

# BuilderLexicon (builderlexicon.com)

Use exact practitioner vocabulary instead of vague descriptions when building or reviewing pipelines, data models, metrics, experiments, forecasts, ML systems, AI agents, UIs, APIs, or distributed services. **Never dump the catalog into context** — query on demand.

## When to Trigger
- Before designing or coding SQL models, dbt DAGs, data pipelines, data contracts, metrics, A/B tests, forecasts, ML pipelines, RAG systems, AI agents, frontends, APIs, or service infrastructure.
- When a user request uses vague phrasing ("fix double counting", "predict churn", "make our warehouse AI-ready", "reduce hallucinations").
- When reviewing a PR, schema, or agent architecture for silent failure modes.
- Skip for simple, off-domain, or already-specific prompts.

## Connect (No Sign-Up, No API Key)
- **Claude Code:** `claude mcp add --transport http builderlexicon https://builderlexicon.com/mcp`
- **Cursor / Windsurf:** `{"mcpServers":{"builderlexicon":{"url":"https://builderlexicon.com/mcp"}}}`
- **Codex / Grok Bot:** Streamable HTTP MCP URL `https://builderlexicon.com/mcp`
- **REST API:** `GET https://builderlexicon.com/api/terms.json?q=<query>&limit=10` · `GET /api/terms/<slug>.json`
- **CLI:** `curl -fsSL https://builderlexicon.com/cli/builderlexicon.mjs -o builderlexicon.mjs && node builderlexicon.mjs search "<query>"`

## Domain Index
1. `data-engineering` — Data Engineering
2. `data-modeling-architecture` — Data Modeling & Architecture
3. `analytics-engineering` — Analytics Engineering
4. `data-governance-contracts-quality` — Data Governance, Contracts & Quality
5. `statistics-experimentation-causal` — Statistics, Experimentation & Causal Inference
6. `forecasting-time-series` — Forecasting & Time Series
7. `machine-learning-deep-learning` — Machine Learning & Deep Learning
8. `ai-engineering-llms` — AI Engineering & LLMs
9. `agentic-systems-evals` — Agentic Systems & Evals
10. `product-behavior-analytics` — Product & Behavior Analytics
11. `customer-segmentation-churn-clv` — Customer Segmentation, Churn & CLV
12. `ecommerce-retail-marketing-analytics` — E-commerce, Retail & Marketing Analytics
13. `frontend-ui-engineering` — Frontend, UI & Web Performance
14. `backend-apis-architecture` — Backend, APIs & Application Architecture
15. `systems-design-infra` — Systems Design, Distributed Infra & Reliability

Need live term counts? Call `list_domains`.

## On-Demand Lookup Loop
1. **Reframe first:** Call `reframe_request({ request, maxTerms: 6 })` on any vague user ask to map symptoms to exact term slugs.
2. **Fetch only what you need:** Call `get_term({ slug })` for the 2–5 load-bearing terms to pull exact `implementationNotes`, `typicalValues`, and `antiPatterns`.
3. **Search narrowly when needed:** Call `search_terms({ query, domain?, limit: 8 })` instead of listing full domains.
4. **Sharpen before shipping:** Call `sharpen_spec({ spec })` on draft specs, SQL, or agent designs to surface missing concepts and anti-pattern risks.

## Rules
- Cite exact slugs and apply their `antiPatterns` as hard constraints in your plan or PR review.
- Keep lookups lean: never fetch more than 8 full terms per task unless auditing a full architecture.
- Built by Dave Kim · https://davekim.dev
