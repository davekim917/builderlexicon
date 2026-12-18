import { useState } from 'react';
import { Demo, Controls, Slider, Readouts, Readout, Svg } from './kit';

/** Dec 1 revenue by arrival delay (hours after the first run). Sample distribution. */
export const ARRIVALS = [
  { h: 0, share: 0.84, label: 'Dec 1 · on time' },
  { h: 6, share: 0.04, label: 'Dec 1 · webhook retries' },
  { h: 18, share: 0.04, label: 'Dec 2 · mobile sync' },
  { h: 30, share: 0.03, label: 'Dec 2 · offline app' },
  { h: 42, share: 0.015, label: 'Dec 3 · batch export' },
  { h: 66, share: 0.02, label: 'Dec 4 · payment settlement' },
  { h: 90, share: 0.011, label: 'Dec 5 · chargeback' },
  { h: 140, share: 0.004, label: 'Dec 7 · manual correction' },
];
const TABLE_DAYS = 730;

export function model(lookbackH: number) {
  const captured = ARRIVALS.filter((a) => a.h <= lookbackH).reduce((s, a) => s + a.share, 0);
  const daysReprocessed = 1 + lookbackH / 24;
  return { completeness: captured, dropped: 1 - captured, daysReprocessed, costVsFull: daysReprocessed / TABLE_DAYS };
}

export default function WatermarkSimulator() {
  const [lookback, setLookback] = useState(0);
  const m = model(lookback);
  const W = 480;
  const x = (h: number) => 30 + (h / 150) * (W - 50);
  return (
    <Demo
      caption={
        <>
          With a <b>{lookback} h</b> lookback, the incremental run captures <b>{(m.completeness * 100).toFixed(1)}%</b> of Dec 1 revenue;{' '}
          {m.dropped > 0.0001 ? <>{(m.dropped * 100).toFixed(1)}% arrives later and is dropped forever.</> : <>nothing is dropped.</>} It reprocesses {m.daysReprocessed.toFixed(1)} days per run —{' '}
          {(m.costVsFull * 100).toFixed(2)}% of a full refresh.
        </>
      }
    >
      <Controls>
        <Slider label="Watermark / lookback window" min={0} max={96} step={6} value={lookback} onChange={setLookback} format={(v) => `${v} h`} />
      </Controls>
      <Svg w={W} h={150} label={`Arrival timeline, ${(m.completeness * 100).toFixed(1)}% captured`}>
        <rect x={x(0) - 6} y={10} width={Math.max(12, x(lookback) - x(0) + 12)} height={110} className="window-band" />
        <line x1={20} x2={W - 10} y1={120} y2={120} className="axis" />
        {[0, 24, 48, 72, 96, 120, 144].map((h) => (
          <text key={h} x={x(h)} y={138} textAnchor="middle" className="axis-label">
            {`Dec ${1 + h / 24}`}
          </text>
        ))}
        {ARRIVALS.map((a) => {
          const hgt = Math.max(6, Math.sqrt(a.share) * 110);
          const cap = a.h <= lookback;
          return (
            <g key={a.h}>
              <rect x={x(a.h) - 7} y={120 - hgt} width={14} height={hgt} rx={3} className="bar" data-tone={cap ? 'ok' : 'bad'} />
              <text x={x(a.h)} y={112 - hgt} textAnchor="middle" className="bar-label">
                {(a.share * 100).toFixed(a.share < 0.01 ? 1 : 0)}%
              </text>
            </g>
          );
        })}
      </Svg>
      <Readouts>
        <Readout label="Revenue completeness" value={`${(m.completeness * 100).toFixed(1)}%`} tone={m.completeness >= 0.995 ? 'ok' : m.completeness >= 0.95 ? 'warn' : 'bad'} />
        <Readout label="Dropped forever" value={`${(m.dropped * 100).toFixed(1)}%`} tone={m.dropped > 0.01 ? 'bad' : 'ok'} />
        <Readout label="Compute vs full refresh" value={`${(m.costVsFull * 100).toFixed(2)}%`} sub={`${m.daysReprocessed.toFixed(1)} days / run`} />
      </Readouts>
    </Demo>
  );
}
