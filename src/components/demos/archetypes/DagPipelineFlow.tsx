import { useMemo, useState } from 'react';
import type { DagNodeState, DagPipelineFlowConfig } from '../../../data/types';
import { Controls, Panel, Readout, Readouts, Segmented, Slider, Summary, Svg, type Tone } from '../kit';

const STATE_TONE: Record<DagNodeState, Tone> = { healthy: 'ok', degraded: 'warn', failed: 'bad', replaying: 'accent', skipped: 'neutral' };
const SEVERITY: DagNodeState[] = ['failed', 'degraded', 'replaying', 'skipped', 'healthy'];

/** Longest-path depth from any source (configs are validated acyclic). */
export function dagDepths(nodes: DagPipelineFlowConfig['nodes'], edges: DagPipelineFlowConfig['edges']): Map<string, number> {
  const depth = new Map(nodes.map((n) => [n.id, 0]));
  for (let pass = 0; pass < nodes.length; pass++) {
    let changed = false;
    for (const e of edges) {
      const d = (depth.get(e.from) ?? 0) + 1;
      if (d > (depth.get(e.to) ?? 0)) {
        depth.set(e.to, d);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return depth;
}

/** Directed pipeline / lineage graph with scenario-driven node states and step-by-step propagation. */
export default function DagPipelineFlow({ config }: { config: DagPipelineFlowConfig }) {
  const depths = useMemo(() => dagDepths(config.nodes, config.edges), [config]);
  const maxDepth = Math.max(...depths.values());
  const [scenarioId, setScenarioId] = useState(config.scenarios[0].id);
  const [step, setStep] = useState(maxDepth);
  const [selected, setSelected] = useState<string | null>(null);
  const scenario = config.scenarios.find((s) => s.id === scenarioId) ?? config.scenarios[0];

  const cols = useMemo(() => {
    const c: string[][] = Array.from({ length: maxDepth + 1 }, () => []);
    for (const n of config.nodes) c[depths.get(n.id) ?? 0].push(n.id);
    return c;
  }, [config.nodes, depths, maxDepth]);
  const W = 480;
  const rowsMax = Math.max(...cols.map((c) => c.length));
  const H = Math.max(96, rowsMax * 58 + 20);
  const nodeW = Math.min(118, (W - 20) / cols.length - 18);
  const pos = new Map<string, { x: number; y: number }>();
  cols.forEach((ids, ci) => {
    const x = 10 + ci * ((W - 20 - nodeW) / Math.max(1, cols.length - 1));
    ids.forEach((nid, ri) => pos.set(nid, { x: cols.length === 1 ? (W - nodeW) / 2 : x, y: (H / (ids.length + 1)) * (ri + 1) - 17 }));
  });
  const reached = (nid: string) => (depths.get(nid) ?? 0) <= step;
  const stateOf = (nid: string): DagNodeState | 'pending' => (reached(nid) ? scenario.nodeStates[nid] : 'pending');
  const visible = config.nodes.filter((n) => reached(n.id));
  const worst = SEVERITY.find((s) => visible.some((n) => scenario.nodeStates[n.id] === s)) ?? 'healthy';
  const sel = config.nodes.find((n) => n.id === selected);
  const label = (s: DagNodeState | 'pending') => s.toUpperCase();

  return (
    <>
      <Controls>
        <Segmented
          label="Scenario"
          value={scenario.id}
          onChange={(v) => {
            setScenarioId(v);
            setStep(maxDepth);
          }}
          options={config.scenarios.map((s) => ({ value: s.id, label: s.label }))}
        />
        {maxDepth > 0 && <Slider label="Propagation step" min={0} max={maxDepth} value={step} onChange={setStep} format={(v) => `${v} / ${maxDepth}`} />}
      </Controls>
      <Svg w={W} h={H} label={`Pipeline graph, scenario ${scenario.label}`}>
        {config.edges.map((e) => {
          const a = pos.get(e.from)!;
          const b = pos.get(e.to)!;
          const st = stateOf(e.to);
          return (
            <path
              key={`${e.from}-${e.to}`}
              className="dag-edge"
              data-tone={st === 'pending' ? undefined : st === 'failed' ? 'bad' : st === 'degraded' ? 'warn' : undefined}
              d={`M${a.x + nodeW},${a.y + 17} C${a.x + nodeW + 24},${a.y + 17} ${b.x - 24},${b.y + 17} ${b.x},${b.y + 17}`}
            />
          );
        })}
        {config.nodes.map((n) => {
          const p = pos.get(n.id)!;
          const st = stateOf(n.id);
          return (
            <g key={n.id} className="dag-g" data-selected={selected === n.id || undefined} onClick={() => setSelected(n.id)}>
              <rect className="dag-node" data-tone={st === 'pending' ? 'blocked' : STATE_TONE[st]} x={p.x} y={p.y} width={nodeW} height={34} rx={7} />
              <text className="dag-label" x={p.x + nodeW / 2} y={p.y + 15} textAnchor="middle">
                {n.label.length > 16 ? `${n.label.slice(0, 15)}…` : n.label}
              </text>
              <text className="dag-label tiny" x={p.x + nodeW / 2} y={p.y + 27} textAnchor="middle">
                {label(st)}
              </text>
            </g>
          );
        })}
      </Svg>
      <div className="node-chips" role="group" aria-label="Inspect a node">
        {config.nodes.map((n) => {
          const st = stateOf(n.id);
          return (
            <button key={n.id} type="button" className="node-chip press" aria-pressed={selected === n.id} data-tone={st === 'pending' ? 'neutral' : STATE_TONE[st]} onClick={() => setSelected(selected === n.id ? null : n.id)}>
              <span className="dot" aria-hidden="true" />
              <span className="mono">{n.label}</span>
            </button>
          );
        })}
      </div>
      {sel && (
        <Panel title={`node · ${sel.label}`} tone={stateOf(sel.id) === 'pending' ? undefined : STATE_TONE[stateOf(sel.id) as DagNodeState]}>
          <p className="small">
            Layer <b>{sel.layer}</b> · state <b className="mono">{label(stateOf(sel.id))}</b>
            {sel.defaultLatencyMs !== undefined && (
              <>
                {' '}
                · typical latency <span className="mono tabular">{sel.defaultLatencyMs.toLocaleString('en-US')} ms</span>
              </>
            )}
          </p>
        </Panel>
      )}
      <Readouts>
        <Readout label={scenario.summaryMetric.label} value={scenario.summaryMetric.value} tone={STATE_TONE[worst]} />
        <Readout label="Nodes reached" value={`${visible.length} / ${config.nodes.length}`} />
        <Readout label="Worst state" value={worst.toUpperCase()} tone={STATE_TONE[worst]} />
      </Readouts>
      <Summary tone={STATE_TONE[worst]}>
        {scenario.label} · step {step}/{maxDepth}: {scenario.explanation}
      </Summary>
    </>
  );
}
