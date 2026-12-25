import { useState } from 'react';
import type { DemoConfig } from '../../data/types';
import { Inline } from '../Inline';
import { ARCHETYPE_LABELS } from './labels';
import SqlTableDiff from './archetypes/SqlTableDiff';
import DagPipelineFlow from './archetypes/DagPipelineFlow';
import CurveSliderSim from './archetypes/CurveSliderSim';
import AbStatCalculator from './archetypes/AbStatCalculator';
import MatrixGridExplorer from './archetypes/MatrixGridExplorer';
import TokenContextMeter from './archetypes/TokenContextMeter';
import AgentLoopTracer from './archetypes/AgentLoopTracer';
import SchemaContractValidator from './archetypes/SchemaContractValidator';
import DistributionDriftLab from './archetypes/DistributionDriftLab';
import FunnelFlowSankey from './archetypes/FunnelFlowSankey';
import TreeHierarchySplit from './archetypes/TreeHierarchySplit';
import ArchitectureTradeoffDial from './archetypes/ArchitectureTradeoffDial';
import EvalRubricGrader from './archetypes/EvalRubricGrader';
import VectorRetrievalLab from './archetypes/VectorRetrievalLab';

function assertNever(x: never): never {
  throw new Error(`Unhandled demo archetype: ${JSON.stringify(x)}`);
}

/** Exhaustive dispatch on `config.archetype` — adding an archetype without a component fails typecheck. */
export function ArchetypeView({ config }: { config: DemoConfig }) {
  switch (config.archetype) {
    case 'sql-table-diff':
      return <SqlTableDiff config={config} />;
    case 'dag-pipeline-flow':
      return <DagPipelineFlow config={config} />;
    case 'curve-slider-sim':
      return <CurveSliderSim config={config} />;
    case 'ab-stat-calculator':
      return <AbStatCalculator config={config} />;
    case 'matrix-grid-explorer':
      return <MatrixGridExplorer config={config} />;
    case 'token-context-meter':
      return <TokenContextMeter config={config} />;
    case 'agent-loop-tracer':
      return <AgentLoopTracer config={config} />;
    case 'schema-contract-validator':
      return <SchemaContractValidator config={config} />;
    case 'distribution-drift-lab':
      return <DistributionDriftLab config={config} />;
    case 'funnel-flow-sankey':
      return <FunnelFlowSankey config={config} />;
    case 'tree-hierarchy-split':
      return <TreeHierarchySplit config={config} />;
    case 'architecture-tradeoff-dial':
      return <ArchitectureTradeoffDial config={config} />;
    case 'eval-rubric-grader':
      return <EvalRubricGrader config={config} />;
    case 'vector-retrieval-lab':
      return <VectorRetrievalLab config={config} />;
    default:
      return assertNever(config);
  }
}

/**
 * The Tactile Instrument Panel: a recessed well holding the archetype, a Reset control in its
 * top-right corner (remounts the archetype with its config defaults) and the static caption.
 */
export function DemoRenderer({ config, title }: { config: DemoConfig; title?: string }) {
  const [resetKey, setResetKey] = useState(0);
  return (
    <div className="demo" data-archetype={config.archetype}>
      <div className="instrument-well">
        <div className="well-head">
          <span className="well-title mono">{title ?? ARCHETYPE_LABELS[config.archetype]}</span>
          <button type="button" className="well-reset press" onClick={() => setResetKey((k) => k + 1)} aria-label="Reset demo to its defaults">
            <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Reset
          </button>
        </div>
        <div className="well-body" key={resetKey}>
          <ArchetypeView config={config} />
        </div>
      </div>
      <p className="demo-caption">
        <strong>What you’re seeing:</strong> <Inline text={config.caption} />
      </p>
    </div>
  );
}

export { ARCHETYPE_LABELS };
export default DemoRenderer;
