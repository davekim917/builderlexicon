import { useMemo, useState } from 'react';
import type { DagNodeState, DagPipelineFlowConfig } from '../../../data/types';
import { Controls, Panel, Readout, Readouts, Segmented, Slider, Summary, Svg, labelWidth, useChartWidth, wrapLabel, type Tone } from '../kit';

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
  const [box, W] = useChartWidth();
  // Left to right while a node keeps a readable width; otherwise the graph runs top to bottom.
  const across = (W - 12) / cols.length - 30 >= 92;
  const most = Math.max(...cols.map((c) => c.length));
  const nodeW = across ? Math.min(168, (W - 12) / cols.length - 30) : Math.min(230, (W - 4) / most - 10);
  const labels = new Map(config.nodes.map((n) => [n.id, wrapLabel(n.label, nodeW - 14)]));
  const nodeH = Math.max(...[...labels.values()].map((l) => l.length)) * 15 + 28;
  const H = across ? Math.max(120, most * (nodeH + 18) + 8) : cols.length * (nodeH + 30) - 24;
  const pos = new Map<string, { x: number; y: number }>();
  cols.forEach((ids, ci) =>
    ids.forEach((nid, ri) =>
      pos.set(
        nid,
        across
          ? { x: cols.length === 1 ? (W - nodeW) / 2 : 4 + ci * ((W - 8 - nodeW) / (cols.length - 1)), y: (H / ids.length) * (ri + 0.5) - nodeH / 2 }
          : { x: (W / ids.length) * (ri + 0.5) - nodeW / 2, y: 2 + ci * (nodeH + 30) },
      ),
    ),
  );
  const wire = (from: string, to: string) => {
    const a = pos.get(from)!;
    const b = pos.get(to)!;
    if (across) {
      const [x1, y1, x2, y2] = [a.x + nodeW, a.y + nodeH / 2, b.x, b.y + nodeH / 2];
      const m = (x2 - x1) / 2;
      return `M${x1},${y1} C${x1 + m},${y1} ${x2 - m},${y2} ${x2},${y2}`;
    }
    const [x1, y1, x2, y2] = [a.x + nodeW / 2, a.y + nodeH, b.x + nodeW / 2, b.y];
    const m = (y2 - y1) / 2;
    return `M${x1},${y1} C${x1},${y1 + m} ${x2},${y2 - m} ${x2},${y2}`;
  };
  const reached = (nid: string) => (depths.get(nid) ?? 0) <= step;
  const stateOf = (nid: string): DagNodeState | 'pending' => (reached(nid) ? scenario.nodeStates[nid] : 'pending');
  const visible = config.nodes.filter((n) => reached(n.id));
  const worst = SEVERITY.find((s) => visible.some((n) => scenario.nodeStates[n.id] === s)) ?? 'healthy';
  const sel = config.nodes.find((n) => n.id === selected);
  const label = (s: DagNodeState | 'pending') => (s === 'pending' ? 'not reached' : s);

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
      <div className="chart" ref={box}>
        <Svg w={W} h={H} label={`Pipeline graph, scenario ${scenario.label}`}>
          {config.edges.map((e) => {
            const st = stateOf(e.to);
            return <path key={`${e.from}-${e.to}`} className="dag-edge" data-tone={st === 'failed' ? 'bad' : st === 'degraded' ? 'warn' : undefined} d={wire(e.from, e.to)} />;
          })}
          {config.nodes.map((n) => {
            const p = pos.get(n.id)!;
            const st = stateOf(n.id);
            const lines = labels.get(n.id)!;
            const top = p.y + (nodeH - lines.length * 15 - 16) / 2 + 11;
            return (
              <g key={n.id} className="dag-g" data-selected={selected === n.id || undefined} onClick={() => setSelected(n.id)}>
                <rect className="dag-node" data-tone={st === 'pending' ? 'blocked' : STATE_TONE[st]} x={p.x} y={p.y} width={nodeW} height={nodeH} rx={4} />
                {lines.map((l, i) => (
                  <text key={i} className="dag-label" x={p.x + nodeW / 2} y={top + i * 15} textAnchor="middle" textLength={labelWidth(l) > nodeW - 6 ? nodeW - 10 : undefined} lengthAdjust="spacingAndGlyphs">
                    {l}
                  </text>
                ))}
                <text className="dag-state" data-tone={st === 'pending' ? undefined : STATE_TONE[st]} x={p.x + nodeW / 2} y={top + lines.length * 15 + 1} textAnchor="middle">
                  {label(st)}
                </text>
              </g>
            );
          })}
        </Svg>
      </div>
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
        <Panel title={sel.label} tone={stateOf(sel.id) === 'pending' ? undefined : STATE_TONE[stateOf(sel.id) as DagNodeState]}>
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
        <Readout label="Worst state" value={worst} tone={STATE_TONE[worst]} />
      </Readouts>
      <Summary tone={STATE_TONE[worst]}>
        {scenario.label} · step {step}/{maxDepth}: {scenario.explanation}
      </Summary>
    </>
  );
}
