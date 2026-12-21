import type { Voice, VoiceId } from './types';

/**
 * Canonical Voice Registry (spec §2). Attribution signals intellectual lineage only:
 * every tradition line is an original summary, never a quote.
 */
export const VOICES: readonly Voice[] = [
  { id: 'joe-reis', label: 'Joe Reis', practitioners: 'Joe Reis & Matt Housley', tradition: 'Data engineering lifecycle and its undercurrents; fit-for-purpose (mixed-model) data modeling.', primaryDomain: 'data-engineering', descriptor: 'Data lifecycle & pipelines' },
  { id: 'andrew-ng', label: 'Andrew Ng', practitioners: 'Andrew Ng', tradition: 'Data-centric AI, ML/DL fundamentals, systematic error analysis and agentic design patterns.', primaryDomain: 'machine-learning-deep-learning', descriptor: 'Data-centric ML & error analysis' },
  { id: 'andrej-karpathy', label: 'Andrej Karpathy', practitioners: 'Andrej Karpathy', tradition: 'LLMs from first principles: tokenization, the pretraining → post-training pipeline, context engineering, Software 3.0.', primaryDomain: 'ai-engineering-llms', descriptor: 'LLMs, tokenization & context' },
  { id: 'kimball-inmon-linstedt', label: 'Kimball · Inmon · Linstedt', practitioners: 'Ralph Kimball, Bill Inmon, Dan Linstedt', tradition: 'Dimensional modeling, the enterprise warehouse (3NF / CIF) and Data Vault.', primaryDomain: 'data-modeling-architecture', descriptor: 'Star schema, 3NF & Data Vault' },
  { id: 'martin-kleppmann', label: 'Martin Kleppmann', practitioners: 'Martin Kleppmann', tradition: 'Distributed data systems: event logs, CDC, stream processing, replication and consistency.', primaryDomain: 'data-engineering', descriptor: 'Distributed streams & storage' },
  { id: 'tristan-handy-dbt', label: 'Tristan Handy / dbt', practitioners: 'Tristan Handy / dbt Labs', tradition: 'Analytics engineering: modular SQL DAGs, software practices for SQL, the semantic layer.', primaryDomain: 'analytics-engineering', descriptor: 'SQL models & semantic layers' },
  { id: 'chad-sanderson', label: 'Chad Sanderson', practitioners: 'Chad Sanderson', tradition: 'Data contracts and shift-left governance between producers and consumers.', primaryDomain: 'data-governance-contracts-quality', descriptor: 'Data contracts & shift-left' },
  { id: 'kohavi-pearl', label: 'Kohavi · Pearl', practitioners: 'Ron Kohavi & Judea Pearl', tradition: 'Trustworthy online controlled experiments and causal inference with DAGs.', primaryDomain: 'statistics-experimentation-causal', descriptor: 'A/B tests & causal DAGs' },
  { id: 'rob-hyndman', label: 'Rob Hyndman', practitioners: 'Rob Hyndman', tradition: 'Forecasting principles: decomposition, ETS/ARIMA, time-series CV, reconciliation and honest intervals.', primaryDomain: 'forecasting-time-series', descriptor: 'Forecasting & time series' },
  { id: 'huyen-husain-yan-liu', label: 'Huyen · Husain · Yan · Liu', practitioners: 'Chip Huyen, Hamel Husain, Eugene Yan, Jason Liu', tradition: 'Production ML and LLM systems: retrieval, structured outputs, error-analysis-first evals.', primaryDomain: 'ai-engineering-llms', descriptor: 'ML systems, RAG & AI evals' },
  { id: 'harness-engineering', label: 'Harness Engineering', practitioners: 'Barry Zhang, Boris Cherny, Thariq Shihipar, Lauren Tan', tradition: 'Agent harness engineering: progressive disclosure, skills, hooks, subagents and verification loops.', primaryDomain: 'agentic-systems-evals', descriptor: 'Skills, hooks & agent loops' },
  { id: 'context-security-practitioners', label: 'Willison · Martin', practitioners: 'Simon Willison & Lance Martin', tradition: 'Context engineering (write, select, compress, isolate) and prompt-injection trust boundaries.', primaryDomain: 'agentic-systems-evals', descriptor: 'Context isolation & prompt security' },
  { id: 'peter-fader', label: 'Peter Fader', practitioners: 'Peter Fader & Bruce Hardie', tradition: 'Customer centricity, the customer-base audit and probabilistic CLV models.', primaryDomain: 'customer-segmentation-churn-clv', descriptor: 'Customer base audits & CLV' },
  { id: 'brian-balfour-reforge', label: 'Brian Balfour / Reforge', practitioners: 'Brian Balfour / Reforge', tradition: 'Growth loops, activation and habit moments, retention curves, behavioral instrumentation.', primaryDomain: 'product-behavior-analytics', descriptor: 'Growth loops, retention & funnels' },
  { id: 'sharp-binet', label: 'Sharp · Binet', practitioners: 'Byron Sharp; Les Binet & Peter Field', tradition: 'Evidence-based marketing effectiveness across two distinct traditions: Byron Sharp (availability, penetration) and Les Binet & Peter Field (brand vs. activation, share of voice, MMM).', primaryDomain: 'ecommerce-retail-marketing-analytics', descriptor: 'Brand growth, MMM & attribution' },
  { id: 'rachitsky-saarinen', label: 'Lenny Rachitsky · Karri Saarinen', practitioners: 'Lenny Rachitsky & Karri Saarinen', tradition: 'Modern product leadership: outcome-first strategy, small teams shipping opinionated high-craft software, and building products in the AI era.', primaryDomain: 'product-management', descriptor: 'Product leadership & craft shipping' },
  { id: 'torres-singer', label: 'Teresa Torres · Ryan Singer', practitioners: 'Teresa Torres & Ryan Singer', tradition: 'Continuous discovery through weekly customer touchpoints and opportunity solution trees, paired with fixed-time appetites, shaping and betting.', primaryDomain: 'product-management', descriptor: 'Continuous discovery & Shape Up' },
  { id: 'abramov-comeau', label: 'Dan Abramov · Josh Comeau', practitioners: 'Dan Abramov & Josh Comeau', tradition: 'UI as a function of state: reconciliation, effects and server/client boundaries, paired with a mental-model-first reading of CSS layout and stacking.', primaryDomain: 'frontend-ui-engineering', descriptor: 'React & CSS mental models' },
  { id: 'kowalski-freiberg', label: 'Emil Kowalski · Rauno Freiberg', practitioners: 'Emil Kowalski & Rauno Freiberg', tradition: 'Design engineering: purposeful motion, interruptible interactions and the small details of feel that make an interface trustworthy.', primaryDomain: 'frontend-ui-engineering', descriptor: 'Design engineering, motion & craft' },
  { id: 'addy-osmani', label: 'Addy Osmani', practitioners: 'Addy Osmani', tradition: 'Web performance as a user-experience budget: loading strategy, JavaScript cost, rendering work and field-measured Core Web Vitals.', primaryDomain: 'frontend-ui-engineering', descriptor: 'Web performance & Core Web Vitals' },
  { id: 'leach-brooker', label: 'Brandur Leach · Marc Brooker', practitioners: 'Brandur Leach & Marc Brooker', tradition: 'Robust service APIs: idempotency keys, Postgres-backed transactional correctness, retries, timeouts and overload behavior under real traffic.', primaryDomain: 'backend-apis-architecture', descriptor: 'APIs, Postgres reliability & overload' },
  { id: 'ousterhout-fowler', label: 'John Ousterhout · Martin Fowler', practitioners: 'John Ousterhout & Martin Fowler', tradition: 'Software design that manages complexity: deep modules with simple interfaces, continuous refactoring and incremental migration of legacy systems.', primaryDomain: 'backend-apis-architecture', descriptor: 'Deep modules, refactoring & migrations' },
  { id: 'hightower-google-sre', label: 'Kelsey Hightower · Google SRE', practitioners: 'Kelsey Hightower & Google SRE', tradition: 'Operating infrastructure as a product: declarative platforms, SLOs, error budgets, toil reduction and blameless incident practice.', primaryDomain: 'systems-design-infra', descriptor: 'Cloud infra, SLOs & error budgets' },
  { id: 'charity-majors', label: 'Charity Majors', practitioners: 'Charity Majors', tradition: 'Observability as the ability to ask new questions of production: wide structured events, high cardinality and debugging from real user impact.', primaryDomain: 'systems-design-infra', descriptor: 'Observability & high-cardinality events' },
  { id: 'owasp-security-engineering', label: 'OWASP · AppSec & Threat Modeling', practitioners: 'OWASP, Adam Shostack, Troy Hunt, Bruce Schneier & Filippo Valsorda', tradition: 'Defensive application and infrastructure security: threat modeling, object-level authorization, modern cryptography and secure-by-default boundaries.', primaryDomain: 'security-appsec', descriptor: 'AppSec, threat modeling & crypto' },
  { id: 'norman-wroblewski-design', label: 'Don Norman · UX & Visual Systems', practitioners: 'Don Norman, Luke Wroblewski, Erik Kennedy, Steve Schoger, Alla Kholmatova & Sara Soueidan', tradition: 'Human-centered interface design: clear affordances, resilient UI states, ergonomic forms, inclusive accessibility and semantic visual systems.', primaryDomain: 'ui-ux-design', descriptor: 'UX craft, accessibility & tokens' },
  { id: 'damodaran-buffett', label: 'Aswath Damodaran · Valuation & Corporate Finance', practitioners: 'Aswath Damodaran, Warren Buffett, Michael Mauboussin, Brad Feld & Howard Marks', tradition: 'Cash-flow-grounded valuation, accounting discipline, capital allocation, venture deal mechanics and market-cycle risk judgment.', primaryDomain: 'financial-analysis-investing', descriptor: 'Valuation, corporate finance & VC' },
  { id: 'bogle-fama-portfolio', label: 'Eugene Fama · Portfolio & Tax-Aware Investing', practitioners: 'Eugene Fama, John Bogle, William Bernstein & Cliff Asness', tradition: 'Evidence-based portfolio construction: factor discipline, low-cost diversification, asset location and tax-aware execution.', primaryDomain: 'financial-analysis-investing', descriptor: 'Portfolios, factors & tax-aware investing' },
  { id: 'lopez-de-prado-thorp', label: 'Marcos López de Prado · Quant & Market Microstructure', practitioners: 'Marcos López de Prado, Ed Thorp, Robert Almgren, Euan Sinclair & Ernest Chan', tradition: 'Quantitative trading discipline: leak-free backtesting, market microstructure and execution impact, fractional sizing and live risk controls.', primaryDomain: 'algorithmic-quant-trading', descriptor: 'Quant backtests, execution & risk' },
];

export const VOICE_IDS = VOICES.map((v) => v.id) as VoiceId[];

/**
 * Voice filter order (v3 spec §1.3 table): grouped by primary domain in canonical domain order,
 * then the table's within-group order. Kept separate so VOICES (and API error payloads) keep their order.
 */
export const VOICE_TAXONOMY_ORDER: readonly VoiceId[] = [
  'joe-reis',
  'martin-kleppmann',
  'kimball-inmon-linstedt',
  'tristan-handy-dbt',
  'chad-sanderson',
  'kohavi-pearl',
  'rob-hyndman',
  'andrew-ng',
  'andrej-karpathy',
  'huyen-husain-yan-liu',
  'harness-engineering',
  'context-security-practitioners',
  'brian-balfour-reforge',
  'peter-fader',
  'sharp-binet',
  'rachitsky-saarinen',
  'torres-singer',
  'abramov-comeau',
  'kowalski-freiberg',
  'addy-osmani',
  'leach-brooker',
  'ousterhout-fowler',
  'hightower-google-sre',
  'charity-majors',
  'owasp-security-engineering',
  'norman-wroblewski-design',
  'damodaran-buffett',
  'bogle-fama-portfolio',
  'lopez-de-prado-thorp',
];

const byId = new Map(VOICES.map((v) => [v.id, v]));

export function getVoice(id: string): Voice | undefined {
  return byId.get(id as VoiceId);
}

export function isVoiceId(id: unknown): id is VoiceId {
  return typeof id === 'string' && byId.has(id as VoiceId);
}

/** Practitioner name → registry id. Covers every name used in the spec §6 lineage tags. */
const PERSON_TO_VOICE: Readonly<Record<string, VoiceId>> = {
  'Joe Reis': 'joe-reis',
  'Andrew Ng': 'andrew-ng',
  'Andrej Karpathy': 'andrej-karpathy',
  'Ralph Kimball': 'kimball-inmon-linstedt',
  'Bill Inmon': 'kimball-inmon-linstedt',
  'Dan Linstedt': 'kimball-inmon-linstedt',
  'Martin Kleppmann': 'martin-kleppmann',
  'Tristan Handy': 'tristan-handy-dbt',
  'Chad Sanderson': 'chad-sanderson',
  'Ron Kohavi': 'kohavi-pearl',
  'Judea Pearl': 'kohavi-pearl',
  'Rob Hyndman': 'rob-hyndman',
  'Chip Huyen': 'huyen-husain-yan-liu',
  'Hamel Husain': 'huyen-husain-yan-liu',
  'Eugene Yan': 'huyen-husain-yan-liu',
  'Jason Liu': 'huyen-husain-yan-liu',
  'Barry Zhang': 'harness-engineering',
  'Barry Zhang (Anthropic)': 'harness-engineering',
  'Boris Cherny': 'harness-engineering',
  'Thariq Shihipar': 'harness-engineering',
  'Thariq': 'harness-engineering',
  'Lauren Tan': 'harness-engineering',
  'Simon Willison': 'context-security-practitioners',
  'Lance Martin': 'context-security-practitioners',
  'Peter Fader': 'peter-fader',
  'Brian Balfour': 'brian-balfour-reforge',
  'Byron Sharp': 'sharp-binet',
  'Les Binet': 'sharp-binet',
  'Lenny Rachitsky': 'rachitsky-saarinen',
  'Karri Saarinen': 'rachitsky-saarinen',
  'Teresa Torres': 'torres-singer',
  'Ryan Singer': 'torres-singer',
  'Dan Abramov': 'abramov-comeau',
  'Josh Comeau': 'abramov-comeau',
  'Emil Kowalski': 'kowalski-freiberg',
  'Rauno Freiberg': 'kowalski-freiberg',
  'Addy Osmani': 'addy-osmani',
  'Brandur Leach': 'leach-brooker',
  'Marc Brooker': 'leach-brooker',
  'John Ousterhout': 'ousterhout-fowler',
  'Martin Fowler': 'ousterhout-fowler',
  'Kelsey Hightower': 'hightower-google-sre',
  'Google SRE': 'hightower-google-sre',
  'Charity Majors': 'charity-majors',
  'OWASP': 'owasp-security-engineering',
  'Adam Shostack': 'owasp-security-engineering',
  'Troy Hunt': 'owasp-security-engineering',
  'Bruce Schneier': 'owasp-security-engineering',
  'Filippo Valsorda': 'owasp-security-engineering',
  'Don Norman': 'norman-wroblewski-design',
  'Luke Wroblewski': 'norman-wroblewski-design',
  'Erik Kennedy': 'norman-wroblewski-design',
  'Steve Schoger': 'norman-wroblewski-design',
  'Alla Kholmatova': 'norman-wroblewski-design',
  'Sara Soueidan': 'norman-wroblewski-design',
  'Aswath Damodaran': 'damodaran-buffett',
  'Warren Buffett': 'damodaran-buffett',
  'Michael Mauboussin': 'damodaran-buffett',
  'Brad Feld': 'damodaran-buffett',
  'Howard Marks': 'damodaran-buffett',
  'Eugene Fama': 'bogle-fama-portfolio',
  'John Bogle': 'bogle-fama-portfolio',
  'William Bernstein': 'bogle-fama-portfolio',
  'Cliff Asness': 'bogle-fama-portfolio',
  'Marcos López de Prado': 'lopez-de-prado-thorp',
  'Ed Thorp': 'lopez-de-prado-thorp',
  'Robert Almgren': 'lopez-de-prado-thorp',
  'Euan Sinclair': 'lopez-de-prado-thorp',
  'Ernest Chan': 'lopez-de-prado-thorp',
};

/**
 * Canonical voiceId for a §6 lineage tag ("Martin Kleppmann / Joe Reis · …"): the registry id of
 * the first-named practitioner. Undefined when the lead name is not in the registry.
 */
export function voiceIdForLineage(tag: string): VoiceId | undefined {
  const lead = tag.split(' · ')[0].split(' / ')[0].trim();
  return PERSON_TO_VOICE[lead];
}
