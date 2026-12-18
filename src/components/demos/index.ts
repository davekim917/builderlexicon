import type { ComponentType } from 'react';
import GrainSwitcher from './GrainSwitcher';
import FanoutSimulator from './FanoutSimulator';
import SemanticConsistency from './SemanticConsistency';
import DefinitionResolver from './DefinitionResolver';
import ScdTimeTravel from './ScdTimeTravel';
import IncrementalExplorer from './IncrementalExplorer';
import GoldenSuite from './GoldenSuite';
import RetryStorm from './RetryStorm';
import BackfillPlanner from './BackfillPlanner';
import CdcComparator from './CdcComparator';
import ContractGate from './ContractGate';
import StalenessClock from './StalenessClock';
import BlockScanner from './BlockScanner';
import WatermarkSimulator from './WatermarkSimulator';
import CohortCurves from './CohortCurves';
import RevenueWaterfall from './RevenueWaterfall';
import FunnelWindow from './FunnelWindow';
import RfmExplorer from './RfmExplorer';
import SessionTimeline from './SessionTimeline';
import GhostCohort from './GhostCohort';
import MixParadox from './MixParadox';
import LeakageSabotage from './LeakageSabotage';
import SplitAnimator from './SplitAnimator';
import ThresholdSlider from './ThresholdSlider';
import ReliabilityDiagram from './ReliabilityDiagram';
import SaturationPlayground from './SaturationPlayground';
import FanChart from './FanChart';
import DriftDiagnostic from './DriftDiagnostic';
import PassKCalculator from './PassKCalculator';
import RetrievalComparator from './RetrievalComparator';
import SchemaValidator from './SchemaValidator';
import ContextGauge from './ContextGauge';
import RubricInspector from './RubricInspector';
import SqlGate from './SqlGate';
import RunawayLoop from './RunawayLoop';

/** demoId (from src/data/terms.ts) → interactive micro-demo component. One per term, no stubs. */
export const DEMOS: Record<string, ComponentType> = {
  'grain-switcher': GrainSwitcher,
  'fanout-simulator': FanoutSimulator,
  'semantic-consistency': SemanticConsistency,
  'definition-resolver': DefinitionResolver,
  'scd-time-travel': ScdTimeTravel,
  'incremental-explorer': IncrementalExplorer,
  'golden-suite': GoldenSuite,
  'retry-storm': RetryStorm,
  'backfill-planner': BackfillPlanner,
  'cdc-comparator': CdcComparator,
  'contract-gate': ContractGate,
  'staleness-clock': StalenessClock,
  'block-scanner': BlockScanner,
  'watermark-simulator': WatermarkSimulator,
  'cohort-curves': CohortCurves,
  'revenue-waterfall': RevenueWaterfall,
  'funnel-window': FunnelWindow,
  'rfm-explorer': RfmExplorer,
  'session-timeline': SessionTimeline,
  'ghost-cohort': GhostCohort,
  'mix-paradox': MixParadox,
  'leakage-sabotage': LeakageSabotage,
  'split-animator': SplitAnimator,
  'threshold-slider': ThresholdSlider,
  'reliability-diagram': ReliabilityDiagram,
  'saturation-playground': SaturationPlayground,
  'fan-chart': FanChart,
  'drift-diagnostic': DriftDiagnostic,
  'passk-calculator': PassKCalculator,
  'retrieval-comparator': RetrievalComparator,
  'schema-validator': SchemaValidator,
  'context-gauge': ContextGauge,
  'rubric-inspector': RubricInspector,
  'sql-gate': SqlGate,
  'runaway-loop': RunawayLoop,
};
