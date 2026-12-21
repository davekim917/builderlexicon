import type { DomainSlug, LexiconTerm, VoiceId } from './types';
import { DATA_ENGINEERING_TERMS } from './domains/data-engineering';
import { DATA_MODELING_ARCHITECTURE_TERMS } from './domains/data-modeling-architecture';
import { ANALYTICS_ENGINEERING_TERMS } from './domains/analytics-engineering';
import { DATA_GOVERNANCE_CONTRACTS_QUALITY_TERMS } from './domains/data-governance-contracts-quality';
import { STATISTICS_EXPERIMENTATION_CAUSAL_TERMS } from './domains/statistics-experimentation-causal';
import { FORECASTING_TIME_SERIES_TERMS } from './domains/forecasting-time-series';
import { MACHINE_LEARNING_DEEP_LEARNING_TERMS } from './domains/machine-learning-deep-learning';
import { AI_ENGINEERING_LLMS_TERMS } from './domains/ai-engineering-llms';
import { AGENTIC_SYSTEMS_EVALS_TERMS } from './domains/agentic-systems-evals';
import { PRODUCT_BEHAVIOR_ANALYTICS_TERMS } from './domains/product-behavior-analytics';
import { CUSTOMER_SEGMENTATION_CHURN_CLV_TERMS } from './domains/customer-segmentation-churn-clv';
import { ECOMMERCE_RETAIL_MARKETING_ANALYTICS_TERMS } from './domains/ecommerce-retail-marketing-analytics';
import { PRODUCT_MANAGEMENT_TERMS } from './domains/product-management';
import { FRONTEND_UI_ENGINEERING_TERMS } from './domains/frontend-ui-engineering';
import { BACKEND_APIS_ARCHITECTURE_TERMS } from './domains/backend-apis-architecture';
import { SYSTEMS_DESIGN_INFRA_TERMS } from './domains/systems-design-infra';
import { SECURITY_APPSEC_TERMS } from './domains/security-appsec';
import { UI_UX_DESIGN_TERMS } from './domains/ui-ux-design';
import { FINANCIAL_ANALYSIS_INVESTING_TERMS } from './domains/financial-analysis-investing';
import { ALGORITHMIC_QUANT_TRADING_TERMS } from './domains/algorithmic-quant-trading';
import { AI_IMAGE_VIDEO_GENERATION_TERMS } from './domains/ai-image-video-generation';
import { ONTOLOGY_KNOWLEDGE_GRAPHS_TERMS } from './domains/ontology-knowledge-graphs';
import { MOTION_VISUAL_DESIGN_TERMS } from './domains/motion-visual-design';
import { DATA_VISUALIZATION_TERMS } from './domains/data-visualization';
import { GAME_DEV_GRAPHICS_TERMS } from './domains/game-dev-graphics';

/** Per-domain term arrays, keyed by domain slug, in catalog order. Every domain is wired even before it is full. */
export const TERMS_BY_DOMAIN: Readonly<Record<DomainSlug, readonly LexiconTerm[]>> = {
  'data-engineering': DATA_ENGINEERING_TERMS,
  'data-modeling-architecture': DATA_MODELING_ARCHITECTURE_TERMS,
  'analytics-engineering': ANALYTICS_ENGINEERING_TERMS,
  'data-governance-contracts-quality': DATA_GOVERNANCE_CONTRACTS_QUALITY_TERMS,
  'statistics-experimentation-causal': STATISTICS_EXPERIMENTATION_CAUSAL_TERMS,
  'forecasting-time-series': FORECASTING_TIME_SERIES_TERMS,
  'machine-learning-deep-learning': MACHINE_LEARNING_DEEP_LEARNING_TERMS,
  'ai-engineering-llms': AI_ENGINEERING_LLMS_TERMS,
  'agentic-systems-evals': AGENTIC_SYSTEMS_EVALS_TERMS,
  'product-behavior-analytics': PRODUCT_BEHAVIOR_ANALYTICS_TERMS,
  'customer-segmentation-churn-clv': CUSTOMER_SEGMENTATION_CHURN_CLV_TERMS,
  'ecommerce-retail-marketing-analytics': ECOMMERCE_RETAIL_MARKETING_ANALYTICS_TERMS,
  'product-management': PRODUCT_MANAGEMENT_TERMS,
  'frontend-ui-engineering': FRONTEND_UI_ENGINEERING_TERMS,
  'backend-apis-architecture': BACKEND_APIS_ARCHITECTURE_TERMS,
  'systems-design-infra': SYSTEMS_DESIGN_INFRA_TERMS,
  'security-appsec': SECURITY_APPSEC_TERMS,
  'ui-ux-design': UI_UX_DESIGN_TERMS,
  'financial-analysis-investing': FINANCIAL_ANALYSIS_INVESTING_TERMS,
  'algorithmic-quant-trading': ALGORITHMIC_QUANT_TRADING_TERMS,
  'ai-image-video-generation': AI_IMAGE_VIDEO_GENERATION_TERMS,
  'ontology-knowledge-graphs': ONTOLOGY_KNOWLEDGE_GRAPHS_TERMS,
  'motion-visual-design': MOTION_VISUAL_DESIGN_TERMS,
  'data-visualization': DATA_VISUALIZATION_TERMS,
  'game-dev-graphics': GAME_DEV_GRAPHICS_TERMS,
};

/**
 * The single typed source of truth for every live term (Batch 1 migrated the 35 v1 terms; Batch 2 completed Domains 1–3 for 118 live terms).
 * Web UI, REST API, SKILL.md, JSON-LD, the CLI, the build-time search index and the MCP server
 * all read from this array. Order = domain order, then authoring order.
 */
export const TERMS: readonly LexiconTerm[] = Object.values(TERMS_BY_DOMAIN).flat();

const bySlug = new Map(TERMS.map((t) => [t.slug, t]));
const indexBySlug = new Map(TERMS.map((t, i) => [t.slug, i]));

/**
 * Alternate slugs accepted anywhere a slug is accepted (API, MCP get_term, /terms/:slug 301).
 * Canonical slugs come from the product spec.
 */
export const SLUG_ALIASES: Readonly<Record<string, string>> = {
  'data-leakage-lookahead-bias': 'data-leakage',
  'lookahead-bias': 'data-leakage',
  'hybrid-search': 'rag-chunking-hybrid-search',
  'rag-hybrid-search': 'rag-chunking-hybrid-search',
  'tool-use-guardrails': 'deterministic-guardrails',
  'guardrails': 'deterministic-guardrails',
  'scd2': 'scd-type-2',
  'cdc': 'change-data-capture',
  'ndr': 'logo-vs-net-dollar-retention',
  'mmm': 'adstock-diminishing-returns',
  'pass-at-k': 'eval-harness',
};

export function getTerm(slug: string): LexiconTerm | undefined {
  return bySlug.get(slug);
}

/** Catalog position of a slug (stable tie-breaker for ranking). */
export function termIndex(slug: string): number {
  return indexBySlug.get(slug) ?? Number.MAX_SAFE_INTEGER;
}

/** Resolve a slug or alias to its canonical slug, or undefined. */
export function resolveSlug(slug: string): string | undefined {
  const s = slug.trim().toLowerCase();
  if (bySlug.has(s)) return s;
  const alias = SLUG_ALIASES[s];
  return alias && bySlug.has(alias) ? alias : undefined;
}

export function termsInDomain(domain: DomainSlug): readonly LexiconTerm[] {
  return TERMS_BY_DOMAIN[domain] ?? [];
}

export function termsByVoice(voiceId: VoiceId): LexiconTerm[] {
  return TERMS.filter((t) => t.voiceLineage.voiceId === voiceId);
}

export { promptAvoid, promptRule } from '../lib/promptCore';
