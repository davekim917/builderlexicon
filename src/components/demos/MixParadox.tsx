import { useState } from 'react';
import { Demo, Controls, Slider, Readouts, Readout, Meter, Panel } from './kit';

export const RATES = { A: { desktop: 0.1, mobile: 0.03 }, B: { desktop: 0.12, mobile: 0.04 } };
const A_MOBILE_SHARE = 0.2;

export function model(bMobileShare: number) {
  const a = (1 - A_MOBILE_SHARE) * RATES.A.desktop + A_MOBILE_SHARE * RATES.A.mobile;
  const b = (1 - bMobileShare) * RATES.B.desktop + bMobileShare * RATES.B.mobile;
  // Stratified comparison: B's rates re-weighted to A's traffic mix.
  const bAtAMix = (1 - A_MOBILE_SHARE) * RATES.B.desktop + A_MOBILE_SHARE * RATES.B.mobile;
  return { a, b, bAtAMix, paradox: b < a };
}

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

export default function MixParadox() {
  const [share, setShare] = useState(0.2);
  const m = model(share);
  return (
    <Demo
      caption={
        m.paradox ? (
          <>
            Variant B wins on Desktop (12% vs 10%) <i>and</i> Mobile (4% vs 3%), yet its blended rate is <b>{pct(m.b)}</b> vs A’s {pct(m.a)} — because {Math.round(share * 100)}% of B’s traffic is low-converting mobile.
            Weighted to the same mix, B converts <b>{pct(m.bAtAMix)}</b>.
          </>
        ) : (
          <>At a {Math.round(share * 100)}% mobile share, B’s blended rate ({pct(m.b)}) beats A’s ({pct(m.a)}). Push B’s mobile share up and watch the top line “lose” while every segment still wins.</>
        )
      }
    >
      <Controls>
        <Slider label="Variant B mobile traffic share" min={0.2} max={0.85} step={0.01} value={share} onChange={setShare} format={(v) => `${Math.round(v * 100)}%`} />
      </Controls>
      <div className="demo-cols2">
        <Panel title="Variant A · 20% mobile">
          <Meter label="Desktop" right="10.0%" value={0.1} max={0.14} tone="neutral" />
          <Meter label="Mobile" right="3.0%" value={0.03} max={0.14} tone="neutral" />
          <Meter label="Blended" right={pct(m.a)} value={m.a} max={0.14} tone="neutral" />
        </Panel>
        <Panel title={`Variant B · ${Math.round(share * 100)}% mobile`} tone={m.paradox ? 'bad' : 'ok'}>
          <Meter label="Desktop" right="12.0% ▲" value={0.12} max={0.14} tone="ok" />
          <Meter label="Mobile" right="4.0% ▲" value={0.04} max={0.14} tone="ok" />
          <Meter label="Blended" right={`${pct(m.b)} ${m.paradox ? '▼' : '▲'}`} value={m.b} max={0.14} tone={m.paradox ? 'bad' : 'ok'} />
        </Panel>
      </div>
      <Readouts>
        <Readout label="Blended A → B" value={`${pct(m.a)} → ${pct(m.b)}`} tone={m.paradox ? 'bad' : 'ok'} />
        <Readout label="B at A’s mix" value={pct(m.bAtAMix)} tone="ok" sub="stratified comparison" />
      </Readouts>
    </Demo>
  );
}
