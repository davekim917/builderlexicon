import type { DemoArchetypeId } from '../../data/types';

/** Verb-first card CTA per demo archetype: names what the visitor operates in that demo. */
export const CARD_CTA_LABELS: Readonly<Record<DemoArchetypeId, string>> = {
  'sql-table-diff': 'Run the query',
  'dag-pipeline-flow': 'Trace the DAG',
  'curve-slider-sim': 'Tune the curve',
  'ab-stat-calculator': 'Run the test',
  'matrix-grid-explorer': 'Explore the grid',
  'token-context-meter': 'Fill the window',
  'agent-loop-tracer': 'Step the loop',
  'schema-contract-validator': 'Break the contract',
  'distribution-drift-lab': 'Shift the drift',
  'funnel-flow-sankey': 'Switch definitions',
  'tree-hierarchy-split': 'Check the roll-up',
  'architecture-tradeoff-dial': 'Weigh the options',
  'eval-rubric-grader': 'Grade the output',
  'vector-retrieval-lab': 'Tune retrieval',
};

export const CARD_CTA_FALLBACK = 'Open entry';

export function getCardCtaLabel(archetype: DemoArchetypeId | undefined): string {
  return (archetype && CARD_CTA_LABELS[archetype]) || CARD_CTA_FALLBACK;
}
