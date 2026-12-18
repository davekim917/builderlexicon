import type { Domain, DomainId } from './types';

export const DOMAINS: readonly Domain[] = [
  {
    id: 'analytics-engineering',
    slug: 'analytics-engineering',
    name: 'Analytics Engineering',
    shortName: 'Analytics Eng',
    description: 'Warehouse modeling and metric definitions — where AI analysts silently hallucinate wrong numbers.',
    accent: '#1D4ED8',
    tint: '#EFF6FF',
    accentDark: '#7AA2FF',
  },
  {
    id: 'data-engineering',
    slug: 'data-engineering',
    name: 'Data Engineering',
    shortName: 'Data Eng',
    description: 'Reliable data plumbing — where AI-generated pipelines break in production.',
    accent: '#B45309',
    tint: '#FFFBEB',
    accentDark: '#F2A950',
  },
  {
    id: 'product-retention-analytics',
    slug: 'product-retention-analytics',
    name: 'Product, Behavior & Retention Analytics',
    shortName: 'Product & Retention',
    description: 'Product analytics, behavior analytics, churn, and segmentation — where business metrics get misread.',
    accent: '#047857',
    tint: '#ECFDF5',
    accentDark: '#4FD1A1',
  },
  {
    id: 'ml-forecasting',
    slug: 'ml-forecasting',
    name: 'Machine Learning & Forecasting',
    shortName: 'ML & Forecasting',
    description: 'Prediction models, forecasting, and marketing mix modeling — where backtests lie.',
    accent: '#C2410C',
    tint: '#FFF7ED',
    accentDark: '#FF8A5B',
  },
  {
    id: 'agentic-ai-engineering',
    slug: 'agentic-ai-engineering',
    name: 'Agentic Building & AI Engineering',
    shortName: 'AI Engineering',
    description: 'Evals, RAG, tool schemas, context management, and guardrails for reliable agents.',
    accent: '#0F766E',
    tint: '#F0FDFA',
    accentDark: '#4FD8C8',
  },
];

export const DOMAIN_IDS = DOMAINS.map((d) => d.id) as DomainId[];

const byId = new Map(DOMAINS.map((d) => [d.id, d]));

export function getDomain(id: string): Domain | undefined {
  return byId.get(id as DomainId);
}

export function isDomainId(id: unknown): id is DomainId {
  return typeof id === 'string' && byId.has(id as DomainId);
}
