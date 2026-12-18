import { useState } from 'react';
import { Demo, Controls, Slider, Segmented, Readouts, Readout, Svg } from './kit';

/** Minutes after 23:40 for 10 clicks by one user (crosses midnight at minute 20). */
export const CLICKS = [0, 4, 11, 17, 26, 59, 66, 118, 124, 176];
const START_MIN = 23 * 60 + 40;
export type Method = 'gap' | 'calendar';

export function model(timeoutMin: number, method: Method) {
  const sessions: number[][] = [];
  if (method === 'gap') {
    CLICKS.forEach((t, i) => {
      if (i === 0 || t - CLICKS[i - 1] > timeoutMin) sessions.push([t]);
      else sessions[sessions.length - 1].push(t);
    });
  } else {
    // GROUP BY DATE(event_at): splits at midnight regardless of activity.
    const byDay = new Map<number, number[]>();
    for (const t of CLICKS) {
      const day = Math.floor((START_MIN + t) / 1440);
      byDay.set(day, [...(byDay.get(day) ?? []), t]);
    }
    sessions.push(...byDay.values());
  }
  const durations = sessions.map((s) => s[s.length - 1] - s[0]);
  const bounces = sessions.filter((s) => s.length === 1).length;
  return { sessions, count: sessions.length, avgDuration: durations.reduce((a, b) => a + b, 0) / sessions.length, bounceRate: bounces / sessions.length };
}

const clock = (t: number) => {
  const m = (START_MIN + t) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export default function SessionTimeline() {
  const [timeout, setTimeoutMin] = useState(30);
  const [method, setMethod] = useState<Method>('gap');
  const m = model(timeout, method);
  const W = 480, x = (t: number) => 20 + (t / 180) * (W - 40);
  return (
    <Demo
      caption={
        method === 'calendar' ? (
          <>Grouping by <code>DATE(event_at)</code> cuts the first visit in half at midnight and lumps unrelated visits together: <b>{m.count} “sessions”</b> that match no real behavior.</>
        ) : (
          <>
            A <b>{timeout}-minute</b> inactivity timeout splits these 10 clicks into <b>{m.count} session{m.count > 1 ? 's' : ''}</b> (avg {Math.round(m.avgDuration)} min, {Math.round(m.bounceRate * 100)}% bounce).
            {timeout < 10 ? ' Too short a timeout shreds real visits into fragments.' : timeout > 45 ? ' Too long a timeout merges separate visits.' : ''}
          </>
        )
      }
    >
      <Controls>
        <Slider label="Inactivity timeout" min={5} max={60} value={timeout} onChange={setTimeoutMin} format={(v) => `${v} min`} />
        <Segmented label="Session logic" value={method} onChange={setMethod} options={[{ value: 'gap', label: 'LAG() gap > timeout' }, { value: 'calendar', label: 'GROUP BY DATE(event_at)' }]} />
      </Controls>
      <Svg w={W} h={110} label={`${m.count} sessions on a click timeline`}>
        <line x1={10} x2={W - 10} y1={60} y2={60} className="axis" />
        <line x1={x(20)} x2={x(20)} y1={18} y2={80} className="ref-line" />
        <text x={x(20)} y={14} textAnchor="middle" className="axis-label">midnight</text>
        {m.sessions.map((s, i) => (
          <rect key={i} x={x(s[0]) - 6} y={40} width={Math.max(12, x(s[s.length - 1]) - x(s[0]) + 12)} height={40} rx={8} className="session-band" data-i={i % 4} />
        ))}
        {CLICKS.map((t) => (
          <g key={t}>
            <circle cx={x(t)} cy={60} r={4.5} className="pt ink" />
            <text x={x(t)} y={100} textAnchor="middle" className="axis-label tiny">{clock(t)}</text>
          </g>
        ))}
      </Svg>
      <Readouts>
        <Readout label="Session count" value={m.count} />
        <Readout label="Avg session duration" value={`${Math.round(m.avgDuration)} min`} />
        <Readout label="Bounce rate" value={`${Math.round(m.bounceRate * 100)}%`} />
      </Readouts>
    </Demo>
  );
}
