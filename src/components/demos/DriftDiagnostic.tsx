import { useState } from 'react';
import { Demo, Controls, Segmented, Readouts, Readout, Svg, seeded } from './kit';

export type DriftMode = 'stable' | 'data' | 'concept';
const N = 300;

/** Points in [0,1]²; the deployed model predicts y = 1 when x1 + x2 > 1. */
function sample(seed: number, shift: number) {
  const r = seeded(seed);
  return Array.from({ length: N }, () => {
    const x1 = Math.min(1, Math.max(0, (r() + r()) / 2 + shift + (r() - 0.5) * 0.2));
    const x2 = Math.min(1, Math.max(0, (r() + r()) / 2 + (r() - 0.5) * 0.2));
    return { x1, x2, noise: r() };
  });
}
const REF = sample(101, 0);

function psi(ref: number[], cur: number[]) {
  const edges = [0.2, 0.4, 0.6, 0.8];
  const bin = (v: number[]) => {
    const c = [0, 0, 0, 0, 0];
    for (const x of v) c[edges.filter((e) => x > e).length]++;
    return c.map((n) => Math.max(n / v.length, 0.005));
  };
  const a = bin(ref), b = bin(cur);
  return a.reduce((s, ai, i) => s + (b[i] - ai) * Math.log(b[i] / ai), 0);
}

export function model(mode: DriftMode) {
  // Concept drift keeps the very same input population as "stable" — only P(Y|X) changes.
  const pts = mode === 'data' ? sample(202, 0.28) : sample(404, 0);
  // True outcome: stable/data drift follow the original concept; concept drift rotates the relationship.
  const truth = (p: { x1: number; x2: number; noise: number }) => {
    const base = mode === 'concept' ? p.x1 > p.x2 : p.x1 + p.x2 > 1;
    return p.noise < 0.07 ? !base : base; // 7% label noise
  };
  const labeled = pts.map((p) => ({ ...p, y: truth(p), pred: p.x1 + p.x2 > 1 }));
  const accuracy = labeled.filter((p) => p.y === p.pred).length / N;
  return { pts: labeled, accuracy, psi: psi(REF.map((p) => p.x1), pts.map((p) => p.x1)) };
}

const psiTone = (v: number) => (v < 0.1 ? 'ok' : v < 0.25 ? 'warn' : 'bad');

export default function DriftDiagnostic() {
  const [mode, setMode] = useState<DriftMode>('stable');
  const m = model(mode);
  const S = 200, sx = (v: number) => 14 + v * (S - 24), sy = (v: number) => S - 14 - v * (S - 24);
  return (
    <Demo
      caption={
        mode === 'stable' ? (
          <>Inputs match the training distribution (PSI <b>{m.psi.toFixed(2)}</b>) and the decision boundary still fits: accuracy <b>{Math.round(m.accuracy * 100)}%</b>.</>
        ) : mode === 'data' ? (
          <>The input cloud shifted right (more of a new user type): PSI jumps to <b>{m.psi.toFixed(2)}</b> and alerts fire, but the x→y relationship is unchanged, so accuracy holds at <b>{Math.round(m.accuracy * 100)}%</b>.</>
        ) : (
          <>Inputs look identical — PSI is a green <b>{m.psi.toFixed(2)}</b> — but the relationship flipped, so accuracy collapses to <b>{Math.round(m.accuracy * 100)}%</b>. Only monitoring realized outcomes catches this.</>
        )
      }
    >
      <Controls>
        <Segmented label="Scenario" value={mode} onChange={setMode} options={[{ value: 'stable', label: 'Stable' }, { value: 'data', label: 'Data drift (X shifts)' }, { value: 'concept', label: 'Concept drift (P(Y|X) flips)' }]} />
      </Controls>
      <div className="demo-cols2 align-center">
        <Svg w={S} h={S} label={`Scatter, accuracy ${Math.round(m.accuracy * 100)}%`}>
          <rect x={sx(0)} y={sy(1)} width={sx(1) - sx(0)} height={sy(0) - sy(1)} className="plot-bg" />
          <line x1={sx(0)} y1={sy(1)} x2={sx(1)} y2={sy(0)} className="cutoff" />
          {m.pts.map((p, i) => (
            <circle key={i} cx={sx(p.x1)} cy={sy(p.x2)} r={2.4} className={`pt ${p.y ? 'churner' : 'retained'}`} data-wrong={p.y !== p.pred} />
          ))}
          <text x={sx(1)} y={sy(1) + 12} textAnchor="end" className="axis-label">model boundary</text>
        </Svg>
        <Readouts>
          <Readout label="Input PSI (x1)" value={m.psi.toFixed(2)} tone={psiTone(m.psi)} sub={m.psi < 0.1 ? 'stable' : m.psi < 0.25 ? 'monitor' : 'significant drift'} />
          <Readout label="Actual model accuracy" value={`${Math.round(m.accuracy * 100)}%`} tone={m.accuracy < 0.75 ? 'bad' : 'ok'} />
        </Readouts>
      </div>
    </Demo>
  );
}
