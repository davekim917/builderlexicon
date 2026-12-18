import { useMemo, useState } from 'react';
import { Demo, Controls, Slider, Readouts, Readout, Svg, seeded, fmtUsd } from './kit';

const OFFER_COST = 20;
const SAVED_VALUE = 250;

/** 100 scored customers: 15 churners, 85 retained (seeded, deterministic). */
export const CUSTOMERS = (() => {
  const r = seeded(2026);
  const beta = (a: number) => Math.min(0.98, Math.max(0.02, a + (r() + r() + r() - 1.5) * 0.28));
  return Array.from({ length: 100 }, (_, i) => {
    const churner = i < 15;
    return { churner, score: churner ? beta(0.55) : beta(0.22) };
  });
})();

export function model(threshold: number) {
  let tp = 0, fp = 0, fn = 0, tn = 0;
  for (const c of CUSTOMERS) {
    const flagged = c.score >= threshold;
    if (flagged && c.churner) tp++;
    else if (flagged) fp++;
    else if (c.churner) fn++;
    else tn++;
  }
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  const net = tp * SAVED_VALUE - (tp + fp) * OFFER_COST;
  return { tp, fp, fn, tn, precision, recall, f1, accuracy: (tp + tn) / 100, net };
}

export function bestThreshold() {
  let best = { t: 0.05, net: -Infinity };
  for (let t = 0.05; t <= 0.951; t += 0.01) {
    const n = model(Number(t.toFixed(2))).net;
    if (n > best.net) best = { t: Number(t.toFixed(2)), net: n };
  }
  return best;
}

export default function ThresholdSlider() {
  const [t, setT] = useState(0.5);
  const m = model(t);
  const best = useMemo(bestThreshold, []);
  const at50 = useMemo(() => model(0.5), []);
  const W = 480, x = (s: number) => 20 + s * (W - 40);
  return (
    <Demo
      caption={
        <>
          At a <b>{t.toFixed(2)}</b> threshold we flag {m.tp + m.fp} customers and catch <b>{m.tp} of 15 churners</b> (precision {Math.round(m.precision * 100)}%, recall {Math.round(m.recall * 100)}%): net{' '}
          <b>{fmtUsd(m.net)}</b> after $20 offers. The best cutoff here is <b>{best.t.toFixed(2)}</b> ({fmtUsd(best.net)}) — not 0.50 ({fmtUsd(at50.net)}).
        </>
      }
    >
      <Controls>
        <Slider label="Decision threshold" min={0.05} max={0.95} step={0.01} value={t} onChange={setT} format={(v) => v.toFixed(2)} />
      </Controls>
      <Svg w={W} h={96} label="Scored customers by churn probability">
        <line x1={20} x2={W - 20} y1={78} y2={78} className="axis" />
        <rect x={x(t)} y={6} width={x(1) - x(t)} height={72} className="flag-zone" />
        <line x1={x(t)} x2={x(t)} y1={4} y2={82} className="cutoff" />
        <line x1={x(best.t)} x2={x(best.t)} y1={4} y2={82} className="ref-line" />
        {CUSTOMERS.map((c, i) => (
          <circle key={i} cx={x(c.score)} cy={c.churner ? 22 + (i % 4) * 7 : 46 + (i % 5) * 6} r={3.4} className={`pt ${c.churner ? 'churner' : 'retained'}`} />
        ))}
        <text x={x(0)} y={94} className="axis-label">0.0</text>
        <text x={x(1)} y={94} textAnchor="end" className="axis-label">1.0</text>
      </Svg>
      <div className="confusion mono tabular" role="table" aria-label="Confusion matrix">
        <span />
        <span className="muted tiny">pred churn</span>
        <span className="muted tiny">pred stay</span>
        <span className="muted tiny">churned</span>
        <span data-tone="ok">TP {m.tp}</span>
        <span data-tone="bad">FN {m.fn}</span>
        <span className="muted tiny">stayed</span>
        <span data-tone="warn">FP {m.fp}</span>
        <span>TN {m.tn}</span>
      </div>
      <Readouts>
        <Readout label="Precision" value={`${Math.round(m.precision * 100)}%`} />
        <Readout label="Recall" value={`${Math.round(m.recall * 100)}%`} />
        <Readout label="F1" value={m.f1.toFixed(2)} />
        <Readout label="Net dollars saved" value={fmtUsd(m.net)} tone={m.net >= best.net * 0.95 ? 'ok' : m.net > 0 ? 'warn' : 'bad'} sub={`accuracy ${Math.round(m.accuracy * 100)}% (misleading)`} />
      </Readouts>
    </Demo>
  );
}
