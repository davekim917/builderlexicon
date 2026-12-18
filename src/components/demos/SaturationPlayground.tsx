import { useState } from 'react';
import { Demo, Controls, Slider, Readouts, Readout, Svg, linePath, fmtUsd } from './kit';

const VMAX = 600_000; // revenue ceiling for the channel ($/week)
const ALPHA = 1.4;
const WEEKS = 10;

export const hill = (a: number, k: number) => (a <= 0 ? 0 : (VMAX * Math.pow(a, ALPHA)) / (Math.pow(a, ALPHA) + Math.pow(k, ALPHA)));
const hillPrime = (a: number, k: number) => (a <= 0 ? 0 : (VMAX * ALPHA * Math.pow(k, ALPHA) * Math.pow(a, ALPHA - 1)) / Math.pow(Math.pow(a, ALPHA) + Math.pow(k, ALPHA), 2));

/** Steady weekly spend S, geometric adstock λ (steady state A = S / (1 − λ)), Hill half-saturation K. */
export function model(spend: number, lambda: number, k: number) {
  const adstocked = spend / (1 - lambda);
  const revenue = hill(adstocked, k);
  const marginal = hillPrime(adstocked, k) / (1 - lambda);
  const average = spend > 0 ? revenue / spend : 0;
  const decay = Array.from({ length: WEEKS }, (_, t) => Math.pow(lambda, t)); // carryover of a one-week spike
  const carryShare = 1 - 1 / decay.reduce((a, b) => a + b, 0);
  return { adstocked, revenue, marginal, average, decay, carryShare, saturated: adstocked > k };
}

export default function SaturationPlayground() {
  const [spend, setSpend] = useState(60_000);
  const [lambda, setLambda] = useState(0.4);
  const [k, setK] = useState(80_000);
  const m = model(spend, lambda, k);
  const W = 480, H = 120;
  const curve = Array.from({ length: 41 }, (_, i) => {
    const s = (i / 40) * 200_000;
    return [24 + (s / 200_000) * (W - 34), H - 18 - (hill(s / (1 - lambda), k) / VMAX) * (H - 28)] as const;
  });
  const cx = 24 + (spend / 200_000) * (W - 34);
  const cy = H - 18 - (m.revenue / VMAX) * (H - 28);
  return (
    <Demo
      caption={
        <>
          {spend === 0 ? (
            <>No spend yet. Raise weekly spend to see the response curve.</>
          ) : (
            <>
              At <b>{fmtUsd(spend)}/week</b>, average ROAS is {m.average.toFixed(2)}× but the <i>next</i> dollar returns <b>{m.marginal.toFixed(2)}×</b> in revenue
              {m.marginal >= 1
                ? ' — still above 1.0×, so there is headroom.'
                : m.saturated
                  ? ' — below 1.0× past the half-saturation point: this channel is saturated, so move budget elsewhere.'
                  : ' — below 1.0× because spend is still under the response threshold (the curve’s slow start), not because it is saturated.'}{' '}
              Break-even is really 1 ÷ contribution margin. With λ = {lambda.toFixed(2)}, {Math.round(m.carryShare * 100)}% of a week’s impact lands in later weeks.
            </>
          )}
        </>
      }
    >
      <Controls>
        <Slider label="Weekly spend" min={0} max={200_000} step={5_000} value={spend} onChange={setSpend} format={(v) => fmtUsd(v)} />
        <Slider label="Adstock decay λ" min={0} max={0.85} step={0.05} value={lambda} onChange={setLambda} format={(v) => v.toFixed(2)} />
        <Slider label="Saturation half-point K" min={20_000} max={200_000} step={5_000} value={k} onChange={setK} format={(v) => fmtUsd(v)} />
      </Controls>
      <Svg w={W} h={90} label="Adstock decay of a one-week spend spike">
        {m.decay.map((d, i) => (
          <g key={i}>
            <rect x={24 + i * 44} y={74 - d * 62} width={30} height={Math.max(1, d * 62)} rx={3} className="bar" data-tone={i === 0 ? 'accent' : 'neutral'} />
            <text x={39 + i * 44} y={86} textAnchor="middle" className="axis-label tiny">{`w${i + 1}`}</text>
          </g>
        ))}
      </Svg>
      <Svg w={W} h={H} label="Hill saturation curve">
        <line x1={24} x2={W - 10} y1={H - 18} y2={H - 18} className="axis" />
        <path d={linePath(curve)} className="series accent" />
        <circle cx={cx} cy={cy} r={6} className="pt sel" />
        <text x={W - 10} y={H - 4} textAnchor="end" className="axis-label">weekly spend → $200k</text>
      </Svg>
      <Readouts>
        <Readout label="Incremental revenue / wk" value={fmtUsd(m.revenue)} />
        <Readout label="Average ROAS" value={`${m.average.toFixed(2)}×`} />
        <Readout label="Marginal ROAS" value={`${m.marginal.toFixed(2)}×`} tone={spend === 0 ? 'neutral' : m.marginal < 1 ? 'bad' : 'ok'} sub={spend === 0 ? 'no spend' : m.marginal >= 1 ? 'above 1.0×' : m.saturated ? 'below 1.0× — saturated' : 'below 1.0× — under threshold'} />
      </Readouts>
    </Demo>
  );
}
