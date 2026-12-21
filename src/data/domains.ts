import type { Discipline, DisciplineId, Domain, DomainSlug } from './types';

/**
 * Top-level disciplines in browse order. Domains stay in catalog order in DOMAINS; UI and /SKILL.md
 * group them under these headings. A discipline may have no live domains yet (it renders nowhere).
 */
export const DISCIPLINES: readonly Discipline[] = [
  {
    id: 'ai-agents',
    label: 'AI, Agents & ML',
    shortLabel: 'AI & Agents',
    description: 'LLM mechanics, agent harnesses and evals, and the ML fundamentals underneath them.',
    spotlight: true,
  },
  {
    id: 'software-security',
    label: 'Software, Systems & Security',
    shortLabel: 'Software',
    description: 'Frontend, backend, distributed infrastructure and the security practice that keeps them standing.',
    spotlight: true,
  },
  {
    id: 'product-design',
    label: 'Product & Design',
    shortLabel: 'Product & Design',
    description: 'Discovery, prioritization, shipping and the design craft that shapes what users touch.',
    spotlight: true,
  },
  {
    id: 'data-analytics',
    label: 'Data & Analytics',
    shortLabel: 'Data',
    description: 'Pipelines, models, metrics, experiments and the customer and marketing analytics built on them.',
    spotlight: true,
  },
  {
    id: 'finance-quant',
    label: 'Finance & Quant',
    shortLabel: 'Finance',
    description: 'Financial modeling, risk and quantitative methods.',
    spotlight: false,
  },
];


/**
 * Domains in catalog order: the 12 v2 domains (spec §1 / §5.1), then post-v3 additions appended. Accents are the spec's WCAG-AA
 * tokens (≥ 4.5:1 on #FFFFFF and #F7F5F0); dark accents are ≥ 4.5:1 on the dark card.
 * tests/schema.test.ts enforces both contrast floors.
 */
export const DOMAINS: readonly Domain[] = [
  {
    id: 'data-engineering',
    slug: 'data-engineering',
    name: 'Data Engineering',
    shortName: 'Data Eng',
    description: 'Ingestion, storage, streaming and orchestration — where AI-generated pipelines break in production.',
    accent: '#B45309',
    tint: '#FFFBEB',
    accentDark: '#F2A950',
    canonicalVoices: ['joe-reis', 'martin-kleppmann'],
    discipline: 'data-analytics',
    spotlight: true,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'data-modeling-architecture',
    slug: 'data-modeling-architecture',
    name: 'Data Modeling & Architecture',
    shortName: 'Modeling',
    description: 'Grain, dimensional models, Data Vault and lakehouse layouts — the shapes every query inherits.',
    accent: '#9A3412',
    tint: '#FFF7ED',
    accentDark: '#FDBA74',
    canonicalVoices: ['kimball-inmon-linstedt', 'joe-reis', 'martin-kleppmann'],
    discipline: 'data-analytics',
    spotlight: false,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'analytics-engineering',
    slug: 'analytics-engineering',
    name: 'Analytics Engineering',
    shortName: 'Analytics Eng',
    description: 'Modular SQL, tests, the semantic layer and governed metrics — where AI analysts silently get numbers wrong.',
    accent: '#1D4ED8',
    tint: '#EFF6FF',
    accentDark: '#7AA2FF',
    canonicalVoices: ['tristan-handy-dbt'],
    discipline: 'data-analytics',
    spotlight: true,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'data-governance-contracts-quality',
    slug: 'data-governance-contracts-quality',
    name: 'Data Governance, Contracts & Quality',
    shortName: 'Governance',
    description: 'Contracts, observability, lineage, privacy and access — the undercurrents that keep data trustworthy.',
    accent: '#4338CA',
    tint: '#EEF2FF',
    accentDark: '#A5B4FC',
    canonicalVoices: ['chad-sanderson', 'joe-reis'],
    discipline: 'data-analytics',
    spotlight: false,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'statistics-experimentation-causal',
    slug: 'statistics-experimentation-causal',
    name: 'Statistics, Experimentation & Causal Inference',
    shortName: 'Stats & Causal',
    description: 'A/B testing discipline and causal reasoning — where confident conclusions come from biased samples.',
    accent: '#7E22CE',
    tint: '#FAF5FF',
    accentDark: '#D8B4FE',
    canonicalVoices: ['kohavi-pearl'],
    discipline: 'data-analytics',
    spotlight: true,
    synthesisMode: 'analysis-brief',
  },
  {
    id: 'forecasting-time-series',
    slug: 'forecasting-time-series',
    name: 'Forecasting & Time Series',
    shortName: 'Forecasting',
    description: 'Decomposition, honest backtests, intervals and reconciliation — where point forecasts pretend to be certain.',
    accent: '#BE185D',
    tint: '#FDF2F8',
    accentDark: '#F9A8D4',
    canonicalVoices: ['rob-hyndman'],
    discipline: 'data-analytics',
    spotlight: false,
    synthesisMode: 'analysis-brief',
  },
  {
    id: 'machine-learning-deep-learning',
    slug: 'machine-learning-deep-learning',
    name: 'Machine Learning & Deep Learning',
    shortName: 'ML & DL',
    description: 'Leakage, thresholds, calibration, drift and error analysis — where backtests lie and models decay.',
    accent: '#C2410C',
    tint: '#FFF7ED',
    accentDark: '#FF8A5B',
    canonicalVoices: ['andrew-ng', 'huyen-husain-yan-liu', 'andrej-karpathy'],
    discipline: 'ai-agents',
    spotlight: true,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'ai-engineering-llms',
    slug: 'ai-engineering-llms',
    name: 'AI Engineering & LLMs',
    shortName: 'AI Eng & LLMs',
    description: 'Tokenization, retrieval, context engineering and inference — the mechanics underneath every LLM feature.',
    accent: '#0F766E',
    tint: '#F0FDFA',
    accentDark: '#4FD8C8',
    canonicalVoices: ['andrej-karpathy', 'huyen-husain-yan-liu', 'context-security-practitioners'],
    discipline: 'ai-agents',
    spotlight: true,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'agentic-systems-evals',
    slug: 'agentic-systems-evals',
    name: 'Agentic Systems & Evals',
    shortName: 'Agents & Evals',
    description: 'Harnesses, tools, guardrails, loops and evals — what separates a demo agent from a reliable one.',
    accent: '#0E7490',
    tint: '#ECFEFF',
    accentDark: '#67E8F9',
    canonicalVoices: ['harness-engineering', 'context-security-practitioners', 'andrew-ng', 'huyen-husain-yan-liu'],
    discipline: 'ai-agents',
    spotlight: true,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'product-behavior-analytics',
    slug: 'product-behavior-analytics',
    name: 'Product & Behavior Analytics',
    shortName: 'Product',
    description: 'Events, funnels, sessions, activation and growth loops — where instrumentation choices decide the answer.',
    accent: '#047857',
    tint: '#ECFDF5',
    accentDark: '#4FD1A1',
    canonicalVoices: ['brian-balfour-reforge', 'kohavi-pearl'],
    discipline: 'data-analytics',
    spotlight: true,
    synthesisMode: 'analysis-brief',
  },
  {
    id: 'customer-segmentation-churn-clv',
    slug: 'customer-segmentation-churn-clv',
    name: 'Customer Segmentation, Churn & CLV',
    shortName: 'Churn & CLV',
    description: 'Cohorts, retention, segmentation and customer value — where blended averages hide who is leaving.',
    accent: '#15803D',
    tint: '#F0FDF4',
    accentDark: '#86EFAC',
    canonicalVoices: ['peter-fader', 'brian-balfour-reforge'],
    discipline: 'data-analytics',
    spotlight: false,
    synthesisMode: 'analysis-brief',
  },
  {
    id: 'ecommerce-retail-marketing-analytics',
    slug: 'ecommerce-retail-marketing-analytics',
    name: 'E-commerce, Retail & Marketing Analytics',
    shortName: 'Commerce & Mktg',
    description: 'Merchandising, inventory, attribution and media mix — where spend looks efficient until you test it.',
    accent: '#A16207',
    tint: '#FEFCE8',
    accentDark: '#FACC15',
    canonicalVoices: ['sharp-binet', 'peter-fader', 'kohavi-pearl', 'rob-hyndman'],
    discipline: 'data-analytics',
    spotlight: false,
    synthesisMode: 'analysis-brief',
  },
  {
    id: 'product-management',
    slug: 'product-management',
    name: 'Product Management & Data Products',
    shortName: 'Product Mgmt',
    description: 'Discovery, prioritization, shaping and shipping — where roadmaps fill with output that never moves an outcome.',
    accent: '#A21CAF',
    tint: '#FDF4FF',
    accentDark: '#F0ABFC',
    canonicalVoices: ['rachitsky-saarinen', 'torres-singer', 'chad-sanderson', 'brian-balfour-reforge'],
    discipline: 'product-design',
    spotlight: true,
    synthesisMode: 'product-brief',
  },
  {
    id: 'frontend-ui-engineering',
    slug: 'frontend-ui-engineering',
    name: 'Frontend, UI & Web Performance',
    shortName: 'Frontend & UI',
    description: 'Rendering, hydration, motion, accessibility and Core Web Vitals — where generated UIs look done but feel broken.',
    accent: '#B91C1C',
    tint: '#FEF2F2',
    accentDark: '#FCA5A5',
    canonicalVoices: ['abramov-comeau', 'kowalski-freiberg', 'addy-osmani'],
    discipline: 'software-security',
    spotlight: true,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'backend-apis-architecture',
    slug: 'backend-apis-architecture',
    name: 'Backend, APIs & Application Architecture',
    shortName: 'Backend & APIs',
    description: 'API contracts, transactions, overload control and module design — where generated services pass tests and fail under load.',
    accent: '#4A7012',
    tint: '#F7FEE7',
    accentDark: '#B5E07A',
    canonicalVoices: ['leach-brooker', 'ousterhout-fowler'],
    discipline: 'software-security',
    spotlight: true,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'systems-design-infra',
    slug: 'systems-design-infra',
    name: 'Systems Design, Distributed Infra & Reliability',
    shortName: 'Systems & Infra',
    description: 'Replication, consensus, SLOs, observability and failure domains — where systems that work on one box fall over at scale.',
    accent: '#475569',
    tint: '#F1F5F9',
    accentDark: '#CBD5E1',
    canonicalVoices: ['martin-kleppmann', 'hightower-google-sre', 'charity-majors'],
    discipline: 'software-security',
    spotlight: true,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'security-appsec',
    slug: 'security-appsec',
    name: 'Security, AppSec & AI Security',
    shortName: 'Security & AppSec',
    description: 'Auth boundaries, injection defense, cryptography, cloud isolation and LLM/MCP trust boundaries — where generated code ships exploitable defaults.',
    accent: '#9F1239',
    tint: '#FFF1F2',
    accentDark: '#FDA4AF',
    canonicalVoices: ['owasp-security-engineering', 'context-security-practitioners'],
    discipline: 'software-security',
    spotlight: true,
    synthesisMode: 'technical-spec',
  },
  {
    id: 'ui-ux-design',
    slug: 'ui-ux-design',
    name: 'UI/UX Design & Visual Systems',
    shortName: 'UI/UX Design',
    description: 'Information hierarchy, interaction states, form ergonomics, accessible contrast and semantic tokens — where interfaces look polished in mocks yet fail real users.',
    accent: '#6D28D9',
    tint: '#F5F3FF',
    accentDark: '#C4B5FD',
    canonicalVoices: ['norman-wroblewski-design', 'kowalski-freiberg'],
    discipline: 'product-design',
    spotlight: true,
    synthesisMode: 'creative-brief',
  },
  {
    id: 'financial-analysis-investing',
    slug: 'financial-analysis-investing',
    name: 'Financial Analysis, Corporate Finance & Investing',
    shortName: 'Finance & Investing',
    description: 'Valuation, accounting quality, SaaS economics, venture cap tables and tax-aware portfolio management — where headline multiples and IRR hide cash reality.',
    accent: '#065F46',
    tint: '#ECFDF5',
    accentDark: '#6EE7B7',
    canonicalVoices: ['damodaran-buffett', 'bogle-fama-portfolio'],
    discipline: 'finance-quant',
    spotlight: false,
    synthesisMode: 'financial-memo',
  },
  {
    id: 'algorithmic-quant-trading',
    slug: 'algorithmic-quant-trading',
    name: 'Algorithmic & Quantitative Trading',
    shortName: 'Quant Trading',
    description: 'Market microstructure, backtest integrity, execution slippage, position sizing and risk controls — where paper Sharpe collapses on live fills.',
    accent: '#075985',
    tint: '#F0F9FF',
    accentDark: '#7DD3FC',
    canonicalVoices: ['lopez-de-prado-thorp'],
    discipline: 'finance-quant',
    spotlight: false,
    synthesisMode: 'financial-memo',
  },
];

export const DOMAIN_IDS = DOMAINS.map((d) => d.id) as DomainSlug[];

const byId = new Map(DOMAINS.map((d) => [d.id, d]));

export function getDomain(id: string): Domain | undefined {
  return byId.get(id as DomainSlug);
}

export function isDomainId(id: unknown): id is DomainSlug {
  return typeof id === 'string' && byId.has(id as DomainSlug);
}

const disciplineById = new Map(DISCIPLINES.map((d) => [d.id, d]));

export function getDiscipline(id: string): Discipline | undefined {
  return disciplineById.get(id as DisciplineId);
}

export interface DisciplineGroup {
  discipline: Discipline;
  domains: Domain[];
}

/** Domains grouped under their discipline, in DISCIPLINES order (catalog order within a group); empty groups are dropped. */
export function domainsByDiscipline(include: (d: Domain) => boolean = () => true): DisciplineGroup[] {
  return DISCIPLINES.map((discipline) => ({ discipline, domains: DOMAINS.filter((d) => d.discipline === discipline.id && include(d)) })).filter((g) => g.domains.length > 0);
}

/** Every domain in discipline browse order (the order pill strips render). */
export const DOMAINS_BY_DISCIPLINE: readonly Domain[] = domainsByDiscipline().flatMap((g) => g.domains);

/** Core domains the hero shows up front, in discipline browse order. */
export const SPOTLIGHT_DOMAINS: readonly Domain[] = DOMAINS_BY_DISCIPLINE.filter((d) => d.spotlight);
