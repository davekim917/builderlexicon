import type { DomainSlug } from '../types';
import { agenticSystemsEvals } from './agentic-systems-evals';
import { aiEngineeringLlms } from './ai-engineering-llms';
import { aiImageVideoGeneration } from './ai-image-video-generation';
import { algorithmicQuantTrading } from './algorithmic-quant-trading';
import { analyticsEngineering } from './analytics-engineering';
import { backendApisArchitecture } from './backend-apis-architecture';
import { customerSegmentationChurnClv } from './customer-segmentation-churn-clv';
import { dataEngineering } from './data-engineering';
import { dataGovernanceContractsQuality } from './data-governance-contracts-quality';
import { dataModelingArchitecture } from './data-modeling-architecture';
import { dataVisualization } from './data-visualization';
import { ecommerceRetailMarketingAnalytics } from './ecommerce-retail-marketing-analytics';
import { financialAnalysisInvesting } from './financial-analysis-investing';
import { forecastingTimeSeries } from './forecasting-time-series';
import { frontendUiEngineering } from './frontend-ui-engineering';
import { gameDevGraphics } from './game-dev-graphics';
import { machineLearningDeepLearning } from './machine-learning-deep-learning';
import { motionVisualDesign } from './motion-visual-design';
import { ontologyKnowledgeGraphs } from './ontology-knowledge-graphs';
import { productBehaviorAnalytics } from './product-behavior-analytics';
import { productManagement } from './product-management';
import { securityAppsec } from './security-appsec';
import { statisticsExperimentationCausal } from './statistics-experimentation-causal';
import { systemsDesignInfra } from './systems-design-infra';
import { uiUxDesign } from './ui-ux-design';

/**
 * One small drawing per term: what the term is about, on a 96 by 96 grid, with no words in it. DESIGN.md has the rules.
 * Classes: none is an ink line, `m` a quiet line, `d` a quiet dashed line, `f` ink fill, `g` quiet fill, `o` and `k` an
 * outline that hides what is behind it, `w` and `wm` a thick bar.
 */
export const TILES: Readonly<Record<DomainSlug, Readonly<Record<string, string>>>> = {
  'data-engineering': dataEngineering,
  'data-modeling-architecture': dataModelingArchitecture,
  'analytics-engineering': analyticsEngineering,
  'data-governance-contracts-quality': dataGovernanceContractsQuality,
  'statistics-experimentation-causal': statisticsExperimentationCausal,
  'forecasting-time-series': forecastingTimeSeries,
  'machine-learning-deep-learning': machineLearningDeepLearning,
  'ai-engineering-llms': aiEngineeringLlms,
  'agentic-systems-evals': agenticSystemsEvals,
  'product-behavior-analytics': productBehaviorAnalytics,
  'customer-segmentation-churn-clv': customerSegmentationChurnClv,
  'ecommerce-retail-marketing-analytics': ecommerceRetailMarketingAnalytics,
  'product-management': productManagement,
  'frontend-ui-engineering': frontendUiEngineering,
  'backend-apis-architecture': backendApisArchitecture,
  'systems-design-infra': systemsDesignInfra,
  'security-appsec': securityAppsec,
  'ui-ux-design': uiUxDesign,
  'financial-analysis-investing': financialAnalysisInvesting,
  'algorithmic-quant-trading': algorithmicQuantTrading,
  'ai-image-video-generation': aiImageVideoGeneration,
  'ontology-knowledge-graphs': ontologyKnowledgeGraphs,
  'motion-visual-design': motionVisualDesign,
  'data-visualization': dataVisualization,
  'game-dev-graphics': gameDevGraphics,
};
