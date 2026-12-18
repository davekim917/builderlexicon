import type { DemoArchetypeId } from '../../data/types';

/** Human labels for each archetype (cards, drawer, API `demo.label`, client search index). */
export const ARCHETYPE_LABELS: Readonly<Record<DemoArchetypeId, string>> = {
  'sql-table-diff': 'SQL Table Diff',
  'dag-pipeline-flow': 'Pipeline DAG Simulator',
  'curve-slider-sim': 'Curve Explorer',
  'ab-stat-calculator': 'Stat Test Calculator',
  'matrix-grid-explorer': 'Matrix Grid Explorer',
  'token-context-meter': 'Context Window Meter',
  'agent-loop-tracer': 'Agent Loop Tracer',
  'schema-contract-validator': 'Contract Gate',
  'distribution-drift-lab': 'Distribution Drift Lab',
  'funnel-flow-sankey': 'Funnel Flow',
  'tree-hierarchy-split': 'Hierarchy Explorer',
  'architecture-tradeoff-dial': 'Trade-off Dial',
  'eval-rubric-grader': 'Eval Rubric Grader',
  'vector-retrieval-lab': 'Retrieval Lab',
};
