import { useState } from 'react';
import { Demo, Controls, Segmented, Readouts, Readout, Svg, linePath, fmtUsd } from './kit';

export type Calib = 'raw' | 'isotonic';
const PRED = [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95];
const COUNTS = [900, 700, 520, 400, 320, 260, 220, 190, 160, 130];
const MARGIN = 120; // $ per conversion
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
const logit = (p: number) => Math.log(p / (1 - p));
/** Overconfident boosted tree trained on oversampled data: observed frequency sits far below predicted. */
const rawObserved = (p: number) => sigmoid((logit(p) - 1.2) * 1.6);
// Isotonic fit on a held-out split: within ±1.5 pts of the diagonal (deterministic residuals).
const ISO_RESID = [0.004, -0.006, 0.01, -0.008, 0.012, -0.01, 0.008, -0.012, 0.009, -0.007];

export function model(calib: Calib) {
  const bins = PRED.map((p, i) => {
    const observed = rawObserved(p);
    const predicted = calib === 'raw' ? p : Math.min(0.99, Math.max(0.01, observed + ISO_RESID[i]));
    return { i, predicted, observed, n: COUNTS[i], expectedRev: COUNTS[i] * predicted * MARGIN, actualRev: COUNTS[i] * observed * MARGIN };
  });
  const N = COUNTS.reduce((a, b) => a + b, 0);
  const brier = bins.reduce((a, b) => a + b.n * (b.observed * (1 - b.predicted) ** 2 + (1 - b.observed) * b.predicted ** 2), 0) / N;
  const ece = bins.reduce((a, b) => a + (b.n / N) * Math.abs(b.predicted - b.observed), 0);
  const expected = bins.reduce((a, b) => a + b.expectedRev, 0);
  const actual = bins.reduce((a, b) => a + b.actualRev, 0);
  return { bins, brier, ece, expected, actual, overstatement: expected / actual };
}

export default function ReliabilityDiagram() {
  const [calib, setCalib] = useState<Calib>('raw');
  const [sel, setSel] = useState(6);
  const m = model(calib);
  const raw = model('raw');
  const b = m.bins[sel];
  const S = 190, P = 26, sx = (v: number) => P + v * (S - P - 8), sy = (v: number) => S - P - v * (S - P - 8);
  return (
    <Demo
      caption={
        calib === 'raw' ? (
          <>
            The uncalibrated model’s “{Math.round(PRED[sel] * 100)}%” bin actually converts <b>{(b.observed * 100).toFixed(0)}%</b> of the time: expected revenue {fmtUsd(b.expectedRev)} vs actual{' '}
            {fmtUsd(b.actualRev)} — <b>{(b.expectedRev / b.actualRev).toFixed(1)}×</b> overstated. It still ranks well; it just isn’t a probability.
          </>
        ) : (
          <>
            After isotonic calibration on a held-out split, predictions sit on the diagonal: this bin predicts {(b.predicted * 100).toFixed(0)}% and converts {(b.observed * 100).toFixed(0)}%. Brier improved{' '}
            {raw.brier.toFixed(3)} → <b>{m.brier.toFixed(3)}</b>.
          </>
        )
      }
    >
      <Controls>
        <Segmented label="Model" value={calib} onChange={setCalib} options={[{ value: 'raw', label: 'Uncalibrated boosted tree' }, { value: 'isotonic', label: 'Isotonic calibrated' }]} />
      </Controls>
      <div className="demo-cols2 align-center">
        <Svg w={S} h={S} label="Reliability diagram">
          <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} className="ref-line" />
          <line x1={sx(0)} x2={sx(1)} y1={sy(0)} y2={sy(0)} className="axis" />
          <line x1={sx(0)} x2={sx(0)} y1={sy(0)} y2={sy(1)} className="axis" />
          <path d={linePath(m.bins.map((x) => [sx(x.predicted), sy(x.observed)]))} className="series accent" />
          {m.bins.map((x) => (
            <circle key={x.i} cx={sx(x.predicted)} cy={sy(x.observed)} r={x.i === sel ? 6 : 4} className={`pt ${x.i === sel ? 'sel' : 'accent'}`} />
          ))}
          <text x={sx(1)} y={S - 6} textAnchor="end" className="axis-label">predicted →</text>
          <text x={4} y={14} className="axis-label">observed ↑</text>
        </Svg>
        <div className="bin-picker" role="radiogroup" aria-label="Inspect a bin">
          {PRED.map((p, i) => (
            <button key={p} type="button" role="radio" aria-checked={i === sel} className="seg-btn press mono" onClick={() => setSel(i)}>
              {Math.round(p * 100)}%
            </button>
          ))}
        </div>
      </div>
      <Readouts>
        <Readout label="Bin expected revenue" value={fmtUsd(b.expectedRev)} />
        <Readout label="Bin actual revenue" value={fmtUsd(b.actualRev)} tone={Math.abs(b.expectedRev / b.actualRev - 1) > 0.1 ? 'bad' : 'ok'} />
        <Readout label="Brier score" value={m.brier.toFixed(3)} tone={calib === 'raw' ? 'bad' : 'ok'} />
        <Readout label="ECE" value={m.ece.toFixed(3)} tone={m.ece > 0.05 ? 'bad' : 'ok'} />
      </Readouts>
    </Demo>
  );
}
