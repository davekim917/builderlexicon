import { useState, type CSSProperties } from 'react';
import type { ArchitectureTradeoffDialConfig } from '../../../data/types';
import { Controls, Panel, Readout, Readouts, Slider, Summary } from '../kit';

const sentence = (s: string) => (s.endsWith('.') ? s : `${s}.`);

/** Weighted fit of each option given priority weights (0–100 per axis). */
export function weightedFit(config: ArchitectureTradeoffDialConfig, weights: number[]) {
  const wsum = weights.reduce((a, b) => a + b, 0) || 1;
  return config.options
    .map((o) => ({ option: o, score: o.scores.reduce((s, v, i) => s + v * weights[i], 0) / wsum }))
    .sort((a, b) => b.score - a.score);
}

function snapWeights(weights: number[]): number[] {
  const snapped = weights.map((w) => Math.max(0, Math.min(100, Math.round(w / 5) * 5)));
  if (Math.max(...snapped) === 0) {
    const best = weights.indexOf(Math.max(...weights));
    snapped[best >= 0 ? best : 0] = 100;
  }
  return snapped;
}

function recMargin(config: ArchitectureTradeoffDialConfig, recId: string, weights: number[]): number {
  const wsum = weights.reduce((a, b) => a + b, 0) || 1;
  const rec = config.options.find((o) => o.id === recId)!;
  const recScore = rec.scores.reduce((s, v, i) => s + v * weights[i], 0) / wsum;
  let bestOther = -Infinity;
  for (const o of config.options) {
    if (o.id === recId) continue;
    const sc = o.scores.reduce((s, v, i) => s + v * weights[i], 0) / wsum;
    if (sc > bestOther) bestOther = sc;
  }
  return recScore - bestOther;
}

/**
 * Derive sensible 0–100 (step 5) priority weights aligned with a preset's recommended option
 * whenever a non-negative linear weight vector can rank it first (or tied for first).
 */
export function presetWeights(config: ArchitectureTradeoffDialConfig, recommendedOptionId: string): number[] {
  const d = config.axes.length;
  const rec = config.options.find((o) => o.id === recommendedOptionId);
  if (!rec || config.options.length < 2) return config.axes.map(() => 50);

  const w = config.axes.map(() => 50);
  let bestW = snapWeights(w);
  let bestMargin = recMargin(config, recommendedOptionId, bestW);

  for (let step = 0; step < 80; step++) {
    const wsum = w.reduce((a, b) => a + b, 0) || 1;
    let worstOther = config.options[0];
    let worstScore = -Infinity;
    for (const o of config.options) {
      if (o.id === recommendedOptionId) continue;
      const sc = o.scores.reduce((s, v, i) => s + v * w[i], 0) / wsum;
      if (sc > worstScore) {
        worstScore = sc;
        worstOther = o;
      }
    }
    const candidate = snapWeights(w);
    const m = recMargin(config, recommendedOptionId, candidate);
    if (m > bestMargin + 1e-9) {
      bestMargin = m;
      bestW = candidate;
    }
    if (bestMargin >= 4 && m >= 4) break;
    for (let i = 0; i < d; i++) {
      w[i] = Math.max(0, Math.min(100, w[i] + 0.6 * (rec.scores[i] - worstOther.scores[i])));
    }
    if (Math.max(...w) === 0) {
      let bestAxis = 0;
      let bestDiff = -Infinity;
      for (let i = 0; i < d; i++) {
        const diff = rec.scores[i] - worstOther.scores[i];
        if (diff > bestDiff) {
          bestDiff = diff;
          bestAxis = i;
        }
      }
      w[bestAxis] = 100;
    }
  }

  // Fallback sweep over single-axis and pair-axis weights in case grid snapping missed a tight boundary.
  if (bestMargin < -1e-6) {
    for (let i = 0; i < d; i++) {
      const e = config.axes.map((_, j) => (j === i ? 100 : 0));
      const m = recMargin(config, recommendedOptionId, e);
      if (m > bestMargin + 1e-9) {
        bestMargin = m;
        bestW = e;
      }
    }
    for (let i = 0; i < d; i++) {
      for (let j = i + 1; j < d; j++) {
        for (const a of [20, 40, 50, 60, 80]) {
          const e = config.axes.map((_, k) => (k === i ? a : k === j ? 100 - a : 0));
          const m = recMargin(config, recommendedOptionId, e);
          if (m > bestMargin + 1e-9) {
            bestMargin = m;
            bestW = e;
          }
        }
      }
    }
  }
  return bestW;
}

/** Multi-axis trade-off comparator: workload presets + priority weights → live recommendation. */
export default function ArchitectureTradeoffDial({ config }: { config: ArchitectureTradeoffDialConfig }) {
  const [presetId, setPresetId] = useState(config.presets[0].id);
  const [weights, setWeights] = useState<number[]>(() => presetWeights(config, config.presets[0].recommendedOptionId));
  const preset = config.presets.find((p) => p.id === presetId) ?? config.presets[0];
  const ranked = weightedFit(config, weights);
  const rec = config.options.find((o) => o.id === preset.recommendedOptionId)!;
  const topScore = ranked[0].score;
  const recEntry = ranked.find((r) => r.option.id === rec.id)!;
  const agree = recEntry.score >= topScore - 1e-6;
  const top = agree ? recEntry : ranked[0];
  const selectPreset = (id: string) => {
    setPresetId(id);
    const next = config.presets.find((p) => p.id === id);
    if (next) setWeights(presetWeights(config, next.recommendedOptionId));
  };
  return (
    <>
      <div className="preset-row" role="radiogroup" aria-label="Workload preset">
        {config.presets.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={p.id === preset.id} className="pill press" onClick={() => selectPreset(p.id)}>
            {p.label}
          </button>
        ))}
      </div>
      <Controls>
        {config.axes.map((axis, i) => (
          <Slider key={axis} label={`Priority: ${axis}`} min={0} max={100} step={5} value={weights[i]} onChange={(v) => setWeights((w) => w.map((x, j) => (j === i ? v : x)))} />
        ))}
      </Controls>
      <div className="tradeoff" role="table" aria-label="Option scores by axis" style={{ '--axes': config.axes.length } as CSSProperties}>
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
              <span key={config.axes[i]} role="cell" className="to-cell" data-axis={config.axes[i]}>
                <span className="to-bar" style={{ transform: `scaleX(${s / 100})` }} />
                <span className="mono tabular tiny">{s}</span>
              </span>
            ))}
            <span role="cell" className="to-fit mono tabular">
              {score.toFixed(0)}
            </span>
          </div>
        ))}
      </div>
      <Panel title={preset.label} tone="ok">
        <p className="small">
          <b>{rec.label}.</b> {preset.rationale} <span className="muted">Best for: {sentence(rec.bestFor)} Avoid when: {sentence(rec.avoidWhen)}</span>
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
