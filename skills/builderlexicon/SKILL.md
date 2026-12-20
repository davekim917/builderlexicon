---
name: builderlexicon
description: Look up exact data, analytics, ML, AI, and software engineering vocabulary, plus product management, specs, and agent anti-patterns from builderlexicon.com before designing, building, or auditing data, AI, product, or full-stack work.
---

# BuilderLexicon (builderlexicon.com)

Use exact practitioner vocabulary instead of vague wording when building or reviewing pipelines, data models, metrics, experiments, forecasts, ML systems, AI agents, product specs, UIs, APIs, or distributed systems. **Never dump the catalog into context**; query on demand.

## When to Trigger
- Before designing or coding SQL models, dbt DAGs, pipelines, data contracts, metrics, A/B tests, forecasts, ML pipelines, RAG systems, AI agents, frontends, APIs, or service infrastructure.
- Before writing discovery plans, roadmaps, prioritization calls, PR/FAQs, or PMF and AI/data product specs.
- When a request uses vague phrasing ("fix double counting", "predict churn", "make our warehouse AI-ready", "reduce hallucinations", "do we have product-market fit?").
- When reviewing a PR, schema, or agent design for silent failure modes.
- Skip for simple, off-domain, or specific prompts.

## Connect
- **Claude Code:** `claude mcp add --transport http builderlexicon https://builderlexicon.com/mcp`
- **Cursor / Windsurf:** `{"mcpServers":{"builderlexicon":{"url":"https://builderlexicon.com/mcp"}}}`
- **Codex / Grok Bot:** Streamable HTTP URL `https://builderlexicon.com/mcp`
- **REST:** `GET https://builderlexicon.com/api/terms.json?q=<query>&limit=10` · `GET /api/terms/<slug>.json`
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
13. `product-management` — Product Management & Data Products
14. `frontend-ui-engineering` — Frontend, UI & Web Performance
15. `backend-apis-architecture` — Backend, APIs & Application Architecture
16. `systems-design-infra` — Systems Design, Distributed Infra & Reliability

Need live term counts? Call `list_domains`.

## On-Demand Lookup Loop
1. **Reframe first:** Call `reframe_request({ request, maxTerms: 6 })` on vague asks to map symptoms to exact term slugs.
2. **Fetch what you need:** Call `get_term({ slug })` for 2–5 load-bearing terms to pull `implementationNotes`, `typicalValues`, and `antiPatterns`.
3. **Search narrowly:** Call `search_terms({ query, domain?, limit: 8 })` instead of listing domains.
4. **Sharpen before shipping:** Call `sharpen_spec({ spec })` on draft specs, SQL, or agent designs to surface missing concepts and anti-pattern risks.

## Rules
- Cite exact slugs and apply their `antiPatterns` as hard constraints in plans or PR reviews.
- Keep lookups lean: never fetch over 8 full terms per task unless auditing a full architecture.
- Built by Dave Kim · https://davekim.dev
