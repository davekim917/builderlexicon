import { useState } from 'react';
import type { ArchitectureTradeoffDialConfig } from '../../../data/types';
import { Controls, Panel, Readout, Readouts, Slider, Summary } from '../kit';

/** Weighted fit of each option given priority weights (0–100 per axis). */
export function weightedFit(config: ArchitectureTradeoffDialConfig, weights: number[]) {
  const wsum = weights.reduce((a, b) => a + b, 0) || 1;
  return config.options
    .map((o) => ({ option: o, score: o.scores.reduce((s, v, i) => s + v * weights[i], 0) / wsum }))
    .sort((a, b) => b.score - a.score);
}

/** Multi-axis trade-off comparator: workload presets + priority weights → live recommendation. */
export default function ArchitectureTradeoffDial({ config }: { config: ArchitectureTradeoffDialConfig }) {
  const [presetId, setPresetId] = useState(config.presets[0].id);
  const [weights, setWeights] = useState<number[]>(() => config.axes.map(() => 50));
  const preset = config.presets.find((p) => p.id === presetId) ?? config.presets[0];
  const ranked = weightedFit(config, weights);
  const top = ranked[0];
  const rec = config.options.find((o) => o.id === preset.recommendedOptionId)!;
  const agree = top.option.id === rec.id;
  return (
    <>
      <div className="preset-row" role="radiogroup" aria-label="Workload preset">
        {config.presets.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={p.id === preset.id} className="pill press" onClick={() => setPresetId(p.id)}>
            {p.label}
          </button>
        ))}
      </div>
      <Controls>
        {config.axes.map((axis, i) => (
          <Slider key={axis} label={`Priority: ${axis}`} min={0} max={100} step={5} value={weights[i]} onChange={(v) => setWeights((w) => w.map((x, j) => (j === i ? v : x)))} />
        ))}
      </Controls>
      <div className="tradeoff" role="table" aria-label="Option scores by axis">
        <div className="to-row to-head" role="row">
          <span role="columnheader">Option</span>
          {config.axes.map((a) => (
            <span key={a} role="columnheader" className="tiny">
              {a}
            </span>
          ))}
          <span role="columnheader" className="tiny">
            Fit
          </span>
        </div>
        {ranked.map(({ option, score }) => (
          <div key={option.id} className="to-row" role="row" data-top={option.id === top.option.id || undefined} data-rec={option.id === rec.id || undefined}>
            <span role="rowheader" className="to-label">
              {option.label}
            </span>
            {option.scores.map((s, i) => (
              <span key={config.axes[i]} role="cell" className="to-cell">
                <span className="to-bar" style={{ transform: `scaleX(${s / 100})` }} />
                <span className="mono tabular tiny">{s}</span>
              </span>
            ))}
            <span role="cell" className="mono tabular">
              {score.toFixed(0)}
            </span>
          </div>
        ))}
      </div>
      <Panel title={`preset · ${preset.label}`} tone="ok">
        <p className="small">
          <b>{rec.label}</b> — {preset.rationale} <span className="muted">Best for: {rec.bestFor}. Avoid when: {rec.avoidWhen}.</span>
        </p>
      </Panel>
      <Readouts>
        <Readout label="Preset recommends" value={rec.label} tone="ok" />
        <Readout label="Your weights favor" value={top.option.label} tone={agree ? 'ok' : 'warn'} sub={`fit ${top.score.toFixed(0)} / 100`} />
      </Readouts>
      <Summary tone={agree ? 'ok' : 'warn'}>
        For “{preset.label}” the recommendation is {rec.label}; your priority weights rank {top.option.label} first (fit {top.score.toFixed(0)}){agree ? '.' : ` — check whether your weights match this workload.`}
      </Summary>
    </>
  );
}
