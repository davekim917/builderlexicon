import { useState } from 'react';
import { Demo, Controls, Toggle, Readouts, Readout, Svg, seeded } from './kit';

type Pt = { tenure: number; ltv: number; activated: boolean; churned: boolean };

/** Generate n points then rescale LTV so the group mean is exact (deterministic). */
function group(n: number, meanLtv: number, activated: number, churned: boolean, seed: number): Pt[] {
  const r = seeded(seed);
  const raw = Array.from({ length: n }, (_, i) => ({
    tenure: churned ? 0.5 + r() * 5 : 4 + r() * 20,
    ltv: churned ? 20 + Math.pow(r(), 1.5) * 260 : 300 + r() * 1100,
    activated: i < activated,
    churned,
  }));
  const k = meanLtv / (raw.reduce((a, p) => a + p.ltv, 0) / n);
  return raw.map((p) => ({ ...p, ltv: p.ltv * k }));
}

// Survivors: 50 accounts, $840 avg LTV, 44 activated (88%). Churned/deleted: 150 accounts.
export const SURVIVORS = group(50, 840, 44, false, 7);
export const GHOSTS = group(150, (310 * 200 - 840 * 50) / 150, 38, true, 11);

export function model(includeChurned: boolean) {
  const pts = includeChurned ? [...SURVIVORS, ...GHOSTS] : SURVIVORS;
  const avgLtv = pts.reduce((a, p) => a + p.ltv, 0) / pts.length;
  const activation = pts.filter((p) => p.activated).length / pts.length;
  return { pts, n: pts.length, avgLtv, activation };
}

export default function GhostCohort() {
  const [include, setInclude] = useState(false);
  const m = model(include);
  const W = 480, H = 180;
  const x = (t: number) => 30 + (t / 25) * (W - 50);
  const y = (v: number) => H - 24 - (Math.min(v, 1800) / 1800) * (H - 40);
  return (
    <Demo
      caption={
        include ? (
          <>
            Restoring the {GHOSTS.length} churned and deleted accounts to the denominator drops average LTV to <b>${Math.round(m.avgLtv)}</b> and activation to <b>{Math.round(m.activation * 100)}%</b> — the real
            business, not just its survivors.
          </>
        ) : (
          <>
            Only today’s {SURVIVORS.length} active accounts: average LTV <b>${Math.round(m.avgLtv)}</b>, activation <b>{Math.round(m.activation * 100)}%</b>. Looks healthy — because everyone who failed was filtered out
            by an <code>INNER JOIN</code> to active subscriptions.
          </>
        )
      }
    >
      <Controls>
        <Toggle label="Include churned & deleted accounts" checked={include} onChange={setInclude} hint="query from all signups with LEFT JOIN" />
      </Controls>
      <Svg w={W} h={H} label={`Scatter of ${m.n} accounts, average LTV $${Math.round(m.avgLtv)}`}>
        <line x1={30} x2={W - 10} y1={H - 24} y2={H - 24} className="axis" />
        <line x1={30} x2={30} y1={10} y2={H - 24} className="axis" />
        <text x={W - 10} y={H - 8} textAnchor="end" className="axis-label">tenure (months) →</text>
        <text x={34} y={16} className="axis-label">LTV ↑</text>
        {GHOSTS.map((p, i) => (
          <circle key={`g${i}`} cx={x(p.tenure)} cy={y(p.ltv)} r={3.2} className="pt ghost" data-shown={include} />
        ))}
        {SURVIVORS.map((p, i) => (
          <circle key={`s${i}`} cx={x(p.tenure)} cy={y(p.ltv)} r={3.6} className="pt accent" />
        ))}
        <line x1={30} x2={W - 10} y1={y(m.avgLtv)} y2={y(m.avgLtv)} className="mean-line" />
        <text x={W - 12} y={y(m.avgLtv) - 5} textAnchor="end" className="bar-label">avg ${Math.round(m.avgLtv)}</text>
      </Svg>
      <Readouts>
        <Readout label="Accounts in denominator" value={m.n} />
        <Readout label="Avg LTV" value={`$${Math.round(m.avgLtv)}`} tone={include ? 'ok' : 'warn'} sub={include ? 'true' : 'survivors only'} />
        <Readout label="Activation" value={`${Math.round(m.activation * 100)}%`} tone={include ? 'ok' : 'warn'} />
      </Readouts>
    </Demo>
  );
}
