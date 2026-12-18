import { useState } from 'react';
import { Demo, Controls, Slider, Segmented, Readouts, Readout, Svg } from './kit';

export type Churners = 'small' | 'large';
// $100k starting cohort: 10 large accounts ($4,060 each) + 90 small accounts.
const START = 100_000;
const LARGE = { n: 10, each: 4_060 };
const SMALL = { n: 90, each: (START - LARGE.n * LARGE.each) / 90 };

export function model(logoChurn: number, contraction: number, expansion: number, who: Churners) {
  const churnCount = Math.round(logoChurn * 100);
  const first = who === 'large' ? LARGE : SMALL;
  const second = who === 'large' ? SMALL : LARGE;
  const fromFirst = Math.min(churnCount, first.n);
  const churnedRev = fromFirst * first.each + (churnCount - fromFirst) * second.each;
  const contractionRev = contraction * START;
  const expansionRev = expansion * START;
  const gdr = Math.min(1, (START - churnedRev - contractionRev) / START);
  const ndr = (START - churnedRev - contractionRev + expansionRev) / START;
  return { churnCount, churnedRev, contractionRev, expansionRev, logoRetention: 1 - churnCount / 100, gdr, ndr, end: START * ndr };
}

const k = (n: number) => `$${(n / 1000).toFixed(1)}k`;

export default function RevenueWaterfall() {
  const [churn, setChurn] = useState(0.1);
  const [contraction, setContraction] = useState(0.03);
  const [expansion, setExpansion] = useState(0.22);
  const [who, setWho] = useState<Churners>('small');
  const m = model(churn, contraction, expansion, who);
  const steps = [
    { label: 'Start', from: 0, to: START, tone: 'neutral' },
    { label: 'Churn', from: START - m.churnedRev, to: START, tone: 'bad' },
    { label: 'Contract', from: START - m.churnedRev - m.contractionRev, to: START - m.churnedRev, tone: 'warn' },
    { label: 'Expand', from: START - m.churnedRev - m.contractionRev, to: m.end, tone: 'ok' },
    { label: 'End', from: 0, to: m.end, tone: 'accent' },
  ];
  const W = 480, H = 170, max = 160_000, base = H - 24;
  const y = (v: number) => base - (v / max) * (base - 10);
  return (
    <Demo
      caption={
        <>
          Losing <b>{m.churnCount}% of logos</b> ({who === 'large' ? 'the biggest accounts' : 'mostly small accounts'}) removes {k(m.churnedRev)} of {k(START)}. With {Math.round(expansion * 100)}% expansion from survivors,
          NDR lands at <b>{Math.round(m.ndr * 100)}%</b> while GDR is {Math.round(m.gdr * 100)}% — {m.ndr >= 1 ? 'logo churn alone would have made this look worse than it is.' : 'the same logo churn hurts far more when large accounts leave.'}
        </>
      }
    >
      <Controls>
        <Slider label="Logo churn" min={0} max={0.25} step={0.01} value={churn} onChange={setChurn} format={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="Contraction" min={0} max={0.15} step={0.01} value={contraction} onChange={setContraction} format={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="Expansion" min={0} max={0.4} step={0.01} value={expansion} onChange={setExpansion} format={(v) => `${Math.round(v * 100)}%`} />
        <Segmented label="Who churns" value={who} onChange={setWho} options={[{ value: 'small', label: 'Small accounts' }, { value: 'large', label: 'Large accounts' }]} />
      </Controls>
      <Svg w={W} h={H} label={`Revenue waterfall ending at ${Math.round(m.ndr * 100)}% NDR`}>
        <line x1={20} x2={W - 10} y1={y(START)} y2={y(START)} className="ref-line" />
        {steps.map((s, i) => {
          const x = 30 + i * 90;
          const top = y(Math.max(s.from, s.to));
          const h = Math.max(1, Math.abs(y(s.from) - y(s.to)));
          return (
            <g key={s.label}>
              <rect x={x} y={top} width={58} height={h} rx={3} className="bar" data-tone={s.tone} />
              <text x={x + 29} y={top - 5} textAnchor="middle" className="bar-label">
                {i === 0 || i === 4 ? k(s.to) : `${s.tone === 'ok' ? '+' : '−'}${k(Math.abs(s.to - s.from))}`}
              </text>
              <text x={x + 29} y={H - 6} textAnchor="middle" className="axis-label">
                {s.label}
              </text>
            </g>
          );
        })}
      </Svg>
      <Readouts>
        <Readout label="Logo retention" value={`${Math.round(m.logoRetention * 100)}%`} />
        <Readout label="GDR" value={`${Math.round(m.gdr * 100)}%`} tone={m.gdr < 0.85 ? 'bad' : 'neutral'} />
        <Readout label="NDR" value={`${Math.round(m.ndr * 100)}%`} tone={m.ndr >= 1 ? 'ok' : 'bad'} />
      </Readouts>
    </Demo>
  );
}
