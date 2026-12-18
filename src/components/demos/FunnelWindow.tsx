import { useState } from 'react';
import { Demo, Controls, Segmented, Toggle, Readouts, Readout, Meter } from './kit';

export const WINDOWS = [
  { id: '15m', label: '15 min', days: 15 / 1440, strict: 0.042 },
  { id: '1h', label: '1 hr', days: 1 / 24, strict: 0.079 },
  { id: '24h', label: '24 hr', days: 1, strict: 0.128 },
  { id: '7d', label: '7 days', days: 7, strict: 0.169 },
  { id: '30d', label: '30 days', days: 30, strict: 0.186 },
] as const;
export type WindowId = (typeof WINDOWS)[number]['id'];
const STEPS = ['Viewed product', 'Added to cart', 'Started checkout', 'Purchased'];
const ENTRY_SPAN_DAYS = 60; // users entered step 1 uniformly over the last 60 days

export function model(windowId: WindowId, anyOrder: boolean, excludeCensored: boolean) {
  const w = WINDOWS.find((x) => x.id === windowId)!;
  const overall = w.strict * (anyOrder ? 1.12 : 1);
  const censoredShare = Math.min(1, w.days / ENTRY_SPAN_DAYS);
  // Users still inside their window have had ~half the time to convert (~55% of the eventual rate).
  const measured = excludeCensored ? overall : overall * (1 - censoredShare) + overall * 0.55 * censoredShare;
  const steps = STEPS.map((label, i) => ({ label, rate: i === 0 ? 1 : Math.pow(measured, i / (STEPS.length - 1)) }));
  return { overall, measured, censoredShare, steps };
}

export default function FunnelWindow() {
  const [win, setWin] = useState<WindowId>('15m');
  const [anyOrder, setAnyOrder] = useState(false);
  const [exclude, setExclude] = useState(true);
  const m = model(win, anyOrder, exclude);
  const w = WINDOWS.find((x) => x.id === win)!;
  return (
    <Demo
      caption={
        <>
          With a <b>{w.label}</b> window and {anyOrder ? 'any-order' : 'strict-order'} steps, view→purchase conversion is <b>{(m.measured * 100).toFixed(1)}%</b>.{' '}
          {exclude
            ? m.censoredShare > 0.05
              ? <>Users who entered in the last {w.label} ({Math.round(m.censoredShare * 100)}%) are excluded because their window hasn’t closed.</>
              : <>Match the window to the real decision cycle — impulse checkout ≈ 1 h, B2B trials 7–14 days.</>
            : <>Including the {Math.round(m.censoredShare * 100)}% of users still inside their window drags it down from {(m.overall * 100).toFixed(1)}% — right-censoring.</>}
        </>
      }
    >
      <Controls>
        <Segmented label="Conversion window" value={win} onChange={setWin} options={WINDOWS.map((x) => ({ value: x.id, label: x.label }))} />
        <Segmented label="Step order" value={anyOrder ? 'any' : 'strict'} onChange={(v) => setAnyOrder(v === 'any')} options={[{ value: 'strict', label: 'Strict order' }, { value: 'any', label: 'Any order' }]} />
        <Toggle label="Exclude users whose window is still open" checked={exclude} onChange={setExclude} />
      </Controls>
      <div className="funnel">
        {m.steps.map((s) => (
          <Meter key={s.label} label={s.label} right={`${(s.rate * 100).toFixed(1)}%`} value={s.rate} max={1} tone="accent" />
        ))}
      </div>
      <Readouts>
        <Readout label="Measured conversion" value={`${(m.measured * 100).toFixed(1)}%`} tone={!exclude && m.censoredShare > 0.05 ? 'bad' : 'ok'} />
        <Readout label="Right-censored users" value={`${(m.censoredShare * 100).toFixed(1)}%`} sub={exclude ? 'excluded' : 'included (biased)'} />
      </Readouts>
    </Demo>
  );
}
