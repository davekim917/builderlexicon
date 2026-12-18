import { useState } from 'react';
import { Demo, Controls, Slider, Segmented, Toggle, Readouts, Readout, seeded } from './kit';

export type Binning = 'quintile' | 'fixed';

// Seeded sample population (500 customers) for NTILE(5) cut points.
const rnd = seeded(42);
const POP = Array.from({ length: 500 }, () => {
  const u = rnd();
  return { recency: Math.round(3 + Math.pow(rnd(), 1.6) * 360), orders: Math.max(1, Math.round(Math.exp(rnd() * 2.6))), spend: Math.round(40 + Math.exp(rnd() * 7.2) * (0.6 + u)) };
});
const cuts = (vals: number[]) => {
  const s = [...vals].sort((a, b) => a - b);
  return [0.2, 0.4, 0.6, 0.8].map((q) => s[Math.floor(q * s.length)]);
};
export const QUINTILE_CUTS = { recency: cuts(POP.map((p) => p.recency)), orders: cuts(POP.map((p) => p.orders)), spend: cuts(POP.map((p) => p.spend)) };
const FIXED_CUTS = { recency: [30, 60, 120, 240], orders: [2, 4, 8, 12], spend: [200, 500, 1000, 2000] };

const score = (v: number, c: number[]) => 1 + c.filter((x) => v > x).length; // 1..5, ascending

export function model(days: number, orders: number, spend: number, binning: Binning, recencyAscendingBug = false) {
  const c = binning === 'quintile' ? QUINTILE_CUTS : FIXED_CUTS;
  const rAsc = score(days, c.recency);
  const R = recencyAscendingBug ? rAsc : 6 - rAsc; // correct: fewest days → 5
  const F = score(orders, c.orders);
  const M = score(spend, c.spend);
  const FM = Math.round((F + M) / 2);
  const segment =
    R >= 4 && FM >= 4 ? 'Champion' : R >= 3 && FM >= 3 ? 'Loyal' : R <= 2 && FM >= 4 ? 'At-Risk Whale' : R <= 2 && FM <= 2 ? 'Hibernating' : R >= 4 && FM <= 2 ? 'Promising' : 'Needs Attention';
  return { R, F, M, FM, segment, code: `${R}${F}${M}` };
}

export const ACTIONS: Record<string, string> = {
  Champion: 'Reward and ask for referrals; early access, no discounts needed.',
  Loyal: 'Upsell and cross-sell; loyalty perks.',
  'At-Risk Whale': 'High-touch win-back now — personal outreach before they lapse.',
  Hibernating: 'Low-cost reactivation only; suppress from expensive campaigns.',
  Promising: 'Onboard to a second purchase within 30 days.',
  'Needs Attention': 'Targeted offer on their favorite category.',
};
const SEG_GRID = (R: number, FM: number) => (R >= 4 && FM >= 4 ? 'Champion' : R >= 3 && FM >= 3 ? 'Loyal' : R <= 2 && FM >= 4 ? 'At-Risk Whale' : R <= 2 && FM <= 2 ? 'Hibernating' : R >= 4 && FM <= 2 ? 'Promising' : 'Needs Attention');

export default function RfmExplorer() {
  const [days, setDays] = useState(14);
  const [orders, setOrders] = useState(9);
  const [spend, setSpend] = useState(1800);
  const [binning, setBinning] = useState<Binning>('quintile');
  const [bug, setBug] = useState(false);
  const m = model(days, orders, spend, binning, bug);
  const right = model(days, orders, spend, binning, false);
  return (
    <Demo
      caption={
        bug && m.segment !== right.segment ? (
          <>
            Scoring Recency ascending gives this customer R={m.R} instead of {right.R}: they’re mislabeled <b>{m.segment}</b> when they’re really <b>{right.segment}</b> — and the campaign targets the wrong people.
          </>
        ) : (
          <>
            {days} days since last order, {orders} orders and ${spend.toLocaleString('en-US')} spend score <b className="mono">R{m.R} F{m.F} M{m.M}</b> → <b>{m.segment}</b>. {ACTIONS[m.segment]}
          </>
        )
      }
    >
      <Controls>
        <Slider label="Days since last order" min={1} max={365} value={days} onChange={setDays} format={(v) => `${v} d`} />
        <Slider label="Orders (12m)" min={1} max={30} value={orders} onChange={setOrders} />
        <Slider label="Total spend" min={0} max={5000} step={50} value={spend} onChange={setSpend} format={(v) => `$${v.toLocaleString('en-US')}`} />
        <Segmented label="Binning" value={binning} onChange={setBinning} options={[{ value: 'quintile', label: 'Quintile bins (NTILE 5)' }, { value: 'fixed', label: 'Fixed thresholds' }]} />
        <Toggle label="Score Recency ascending" checked={bug} onChange={setBug} hint="the common agent bug" />
      </Controls>
      <div className="rfm-grid" role="img" aria-label={`RFM grid: R${m.R}, FM${m.FM}, ${m.segment}`}>
        {[5, 4, 3, 2, 1].map((fm) => (
          <div key={fm} className="rfm-row">
            <span className="mono small rfm-axis">FM{fm}</span>
            {[1, 2, 3, 4, 5].map((r) => {
              const seg = SEG_GRID(r, fm);
              return (
                <span key={r} className="rfm-cell small" data-seg={seg.replace(/\W/g, '').toLowerCase()} data-active={r === m.R && fm === m.FM}>
                  {r === m.R && fm === m.FM ? '●' : ''}
                </span>
              );
            })}
          </div>
        ))}
        <div className="rfm-row">
          <span />
          {[1, 2, 3, 4, 5].map((r) => (
            <span key={r} className="mono small rfm-axis center">
              R{r}
            </span>
          ))}
        </div>
      </div>
      <Readouts>
        <Readout label="RFM code" value={m.code} />
        <Readout label="Segment" value={m.segment} tone={m.segment === 'At-Risk Whale' ? 'bad' : m.segment === 'Champion' ? 'ok' : 'neutral'} />
      </Readouts>
    </Demo>
  );
}
