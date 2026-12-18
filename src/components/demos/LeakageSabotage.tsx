import { useState } from 'react';
import { Demo, Controls, Toggle, Readouts, Readout, Svg } from './kit';

export const LEAKS = [
  { id: 'scaler', label: 'Global scaler fitted before train/test split', backtest: 0.02, live: -0.01, end: 1 },
  { id: 'lifetime', label: 'Feature: total_lifetime_orders (includes Nov)', backtest: 0.12, live: -0.12, end: 1.0 },
  { id: 'reason', label: 'Feature: account_closed_reason', backtest: 0.08, live: -0.09, end: 0.9 },
] as const;
export type LeakId = (typeof LEAKS)[number]['id'];
const BASE_AUC = 0.76;

export function model(on: Record<LeakId, boolean>) {
  const active = LEAKS.filter((l) => on[l.id]);
  const backtest = BASE_AUC + active.reduce((a, l) => a + l.backtest, 0);
  const live = BASE_AUC + active.reduce((a, l) => a + l.live, 0);
  return { active, backtest, live, gap: backtest - live };
}

const FEATURES = [
  { id: 'base', label: 'orders_last_90d', from: 0.25, to: 0.5 },
  { id: 'base2', label: 'support_tickets_30d', from: 0.42, to: 0.5 },
  { id: 'lifetime', label: 'total_lifetime_orders', from: 0.0, to: 1.0 },
  { id: 'reason', label: 'account_closed_reason', from: 0.72, to: 0.9 },
];

export default function LeakageSabotage() {
  const [on, setOn] = useState<Record<LeakId, boolean>>({ scaler: false, lifetime: false, reason: false });
  const m = model(on);
  const W = 480, x = (f: number) => 150 + f * (W - 165);
  return (
    <Demo
      caption={
        m.active.length ? (
          <>
            {m.active.length} leak{m.active.length > 1 ? 's' : ''} push backtest AUC to <b>{m.backtest.toFixed(2)}{m.backtest >= 0.95 ? ' (Fake!)' : ''}</b>, but in production — where Nov data doesn’t exist on Oct 1 — AUC falls to{' '}
            <b>{m.live.toFixed(2)}</b>. The gap ({m.gap.toFixed(2)}) is information the model will never have when it predicts.
          </>
        ) : (
          <>Every feature is computed from data available on the prediction date (Oct 1): backtest and production AUC agree at <b>{m.backtest.toFixed(2)}</b>. Switch a leak on.</>
        )
      }
    >
      <Controls>
        {LEAKS.map((l) => (
          <Toggle key={l.id} label={l.label} checked={on[l.id]} onChange={(v) => setOn((o) => ({ ...o, [l.id]: v }))} />
        ))}
      </Controls>
      <Svg w={W} h={130} label="Feature windows relative to the Oct 1 prediction date">
        <line x1={x(0.5)} x2={x(0.5)} y1={8} y2={122} className="cutoff" />
        <text x={x(0.5) + 4} y={16} className="axis-label">prediction date · Oct 1</text>
        <text x={x(0.75)} y={128} textAnchor="middle" className="axis-label">future (label window)</text>
        {FEATURES.filter((f) => f.id.startsWith('base') || on[f.id as LeakId]).map((f, i) => {
          const leak = f.to > 0.5;
          return (
            <g key={f.id}>
              <text x={8} y={34 + i * 24} className="axis-label">{f.label}</text>
              {f.from < 0.5 && <rect x={x(f.from)} y={24 + i * 24} width={x(Math.min(f.to, 0.5)) - x(f.from)} height={12} rx={3} className="bar" data-tone="ok" />}
              {leak && <rect x={x(Math.max(0.5, f.from))} y={24 + i * 24} width={x(f.to) - x(Math.max(0.5, f.from))} height={12} rx={3} className="bar" data-tone="bad" />}
            </g>
          );
        })}
      </Svg>
      <Readouts>
        <Readout label="Backtest AUC" value={m.backtest.toFixed(2)} tone={m.backtest > 0.9 ? 'bad' : 'ok'} sub={m.backtest > 0.9 ? 'too good to be true' : undefined} />
        <Readout label="Live production AUC" value={m.live.toFixed(2)} tone={m.live < 0.7 ? 'bad' : 'ok'} />
        <Readout label="Optimism gap" value={m.gap.toFixed(2)} tone={m.gap > 0.05 ? 'bad' : 'ok'} />
      </Readouts>
    </Demo>
  );
}
