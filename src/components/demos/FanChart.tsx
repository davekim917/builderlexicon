import { useState } from 'react';
import { Demo, Controls, Slider, Segmented, Readouts, Readout, Svg, linePath, fmtInt, fmtUsd } from './kit';

export type Band = 50 | 80 | 95;
export type Policy = 'point' | 'upper';
export const Z: Record<Band, number> = { 50: 0.674, 80: 1.2816, 95: 1.96 };
const SIGMA_1W = 90; // units, one-week-ahead forecast error
const HOLD_COST = 2; // $ per unit per week
const STOCKOUT_COST = 9; // $ margin lost per unit short

export const point = (h: number) => 1000 + 12 * h;
export const sigma = (h: number) => SIGMA_1W * Math.sqrt(h);

export function model(horizon: number, band: Band, policy: Policy) {
  const p = point(horizon);
  const half = Z[band] * sigma(horizon);
  const order = policy === 'point' ? p : p + half;
  const stockoutRisk = policy === 'point' ? 0.5 : (1 - band / 100) / 2;
  const safety = order - p;
  return { point: p, lower: p - half, upper: p + half, order, stockoutRisk, safety, holding: safety * HOLD_COST, expectedShortCost: stockoutRisk * sigma(horizon) * 0.4 * STOCKOUT_COST };
}

export default function FanChart() {
  const [h, setH] = useState(6);
  const [band, setBand] = useState<Band>(80);
  const [policy, setPolicy] = useState<Policy>('point');
  const m = model(h, band, policy);
  const W = 480, H = 160, x = (w: number) => 30 + (w / 12) * (W - 44), y = (u: number) => H - 20 - ((u - 400) / 1300) * (H - 30);
  const weeks = Array.from({ length: 13 }, (_, i) => i);
  const upper = weeks.map((w) => [x(w), y(point(w) + Z[band] * sigma(w))] as const);
  const lower = weeks.map((w) => [x(w), y(point(w) - Z[band] * sigma(w))] as const).reverse();
  return (
    <Demo
      caption={
        policy === 'point' ? (
          <>
            Ordering to the point forecast ({fmtInt(m.point)} units in week {h}) means a <b>50% chance of stocking out</b> — half of all outcomes land above it. The {band}% band at week {h} spans{' '}
            {fmtInt(m.lower)}–{fmtInt(m.upper)} and widens with the horizon.
          </>
        ) : (
          <>
            Ordering to the {band}% upper bound ({fmtInt(m.order)} units) cuts stockout risk to <b>{(m.stockoutRisk * 100).toFixed(1)}%</b> for {fmtInt(m.safety)} units of safety stock (
            {fmtUsd(m.holding)}/week holding cost).
          </>
        )
      }
    >
      <Controls>
        <Slider label="Forecast horizon" min={1} max={12} value={h} onChange={setH} format={(v) => `${v} wk`} />
        <Segmented label="Confidence band" value={band} onChange={setBand} options={[{ value: 50, label: '50%' }, { value: 80, label: '80%' }, { value: 95, label: '95%' }]} />
        <Segmented label="Order quantity" value={policy} onChange={setPolicy} options={[{ value: 'point', label: 'Point forecast' }, { value: 'upper', label: `P${50 + band / 2} upper bound` }]} />
      </Controls>
      <Svg w={W} h={H} label={`Forecast fan chart, ${band}% band`}>
        <path d={`${linePath(upper)} ${linePath(lower).replace('M', 'L')} Z`} className="fan" />
        <path d={linePath(weeks.map((w) => [x(w), y(point(w))]))} className="series accent" />
        <line x1={x(h)} x2={x(h)} y1={10} y2={H - 20} className="cutoff" />
        <circle cx={x(h)} cy={y(m.order)} r={5.5} className="pt sel" />
        <line x1={30} x2={W - 14} y1={H - 20} y2={H - 20} className="axis" />
        <text x={30} y={H - 6} className="axis-label">now</text>
        <text x={W - 14} y={H - 6} textAnchor="end" className="axis-label">+12 wk</text>
      </Svg>
      <Readouts>
        <Readout label={`Week ${h} P50`} value={fmtInt(m.point)} />
        <Readout label={`${band}% interval`} value={`${fmtInt(m.lower)}–${fmtInt(m.upper)}`} />
        <Readout label="Stockout risk" value={`${(m.stockoutRisk * 100).toFixed(1)}%`} tone={m.stockoutRisk >= 0.25 ? 'bad' : 'ok'} />
        <Readout label="Safety stock" value={`${fmtInt(m.safety)} u`} sub={`${fmtUsd(m.holding)}/wk holding`} />
      </Readouts>
    </Demo>
  );
}
