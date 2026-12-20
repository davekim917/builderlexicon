import type { Domain, DomainSlug } from './types';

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
    canonicalVoices: ['kimball-inmon-linstedt', 'joe-reis'],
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
    canonicalVoices: ['rob-hyndman', 'andrew-ng'],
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
    canonicalVoices: ['andrew-ng', 'huyen-husain-yan-liu'],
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
    canonicalVoices: ['sharp-binet', 'peter-fader'],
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
