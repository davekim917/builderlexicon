import { useState } from 'react';
import { Demo, Controls, Slider, Toggle, Readouts, Readout, Svg } from './kit';

export type Status = 'FRESH' | 'WARN' | 'STALE';
export const NODES = [
  { id: 'src_payments', x: 40, y: 60 },
  { id: 'stg_payments', x: 160, y: 60 },
  { id: 'fct_revenue', x: 280, y: 60 },
  { id: 'exec_dashboard', x: 410, y: 25 },
  { id: 'ai_agent', x: 410, y: 95 },
] as const;
const EDGES: [number, number][] = [[0, 1], [1, 2], [2, 3], [2, 4]];

export function model(delayH: number, warnH: number, errorH: number, breaker: boolean) {
  const status: Status = delayH >= errorH ? 'STALE' : delayH >= warnH ? 'WARN' : 'FRESH';
  const blocked = breaker && status === 'STALE';
  const silentlyServed = !breaker && status === 'STALE';
  return { status, blocked, silentlyServed, ageH: delayH };
}

const TONE: Record<Status, string> = { FRESH: 'ok', WARN: 'warn', STALE: 'bad' };
const fmtH = (h: number) => (h < 1 ? `${Math.round(h * 60)} min` : `${h.toFixed(h % 1 ? 2 : 0)} h`);

export default function StalenessClock() {
  const [delay, setDelay] = useState(0.5);
  const [warn, setWarn] = useState(2);
  const [error, setError] = useState(6);
  const [breaker, setBreaker] = useState(false);
  const m = model(delay, warn, Math.max(error, warn + 1), breaker);
  const tone = TONE[m.status];
  return (
    <Demo
      caption={
        m.status === 'FRESH' ? (
          <>Source data is <b>{fmtH(delay)}</b> old — under the {warn} h warn threshold, everything downstream is FRESH.</>
        ) : m.status === 'WARN' ? (
          <>At <b>{fmtH(delay)}</b> the source crosses warn ({warn} h): an alert fires while consumers keep reading. Note the job may still “succeed” with 0 new rows.</>
        ) : m.blocked ? (
          <>At <b>{fmtH(delay)}</b> the source is STALE. The circuit breaker <b>blocks</b> the publish: the dashboard shows a staleness banner and the AI agent refuses to answer from old data.</>
        ) : (
          <>At <b>{fmtH(delay)}</b> the source is STALE, but with no circuit breaker the AI agent <b>silently answers from {fmtH(delay)}-old data</b> — every job still exited 0.</>
        )
      }
    >
      <Controls>
        <Slider label="Source delay" min={0} max={18} step={0.25} value={delay} onChange={setDelay} format={fmtH} />
        <Slider label="Warn after" min={1} max={6} step={0.5} value={warn} onChange={setWarn} format={(v) => `${v} h`} />
        <Slider label="Error after" min={2} max={12} step={0.5} value={Math.max(error, warn + 1)} onChange={setError} format={(v) => `${v} h`} />
        <Toggle label="Circuit breaker" checked={breaker} onChange={setBreaker} hint="block stale data from consumers" />
      </Controls>
      <Svg w={480} h={120} label={`Freshness DAG, status ${m.status}`}>
        {EDGES.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={NODES[a].x + 50} y1={NODES[a].y} x2={NODES[b].x - 50} y2={NODES[b].y} className="dag-edge" data-tone={m.blocked && a === 2 ? 'blocked' : tone} />
        ))}
        {NODES.map((n, i) => {
          const consumer = i >= 3;
          const t = consumer && m.blocked ? 'blocked' : tone;
          return (
            <g key={n.id} transform={`translate(${n.x - 50},${n.y - 16})`}>
              <rect width="100" height="32" rx="6" className="dag-node" data-tone={t} />
              <text x="50" y="20" textAnchor="middle" className="dag-label">
                {n.id}
              </text>
            </g>
          );
        })}
      </Svg>
      <Readouts>
        <Readout label="MAX(event_at) age" value={fmtH(m.ageH)} tone={tone as 'ok'} />
        <Readout label="Source status" value={m.status} tone={tone as 'ok'} />
        <Readout label="AI agent" value={m.blocked ? 'BLOCKED' : m.silentlyServed ? 'SERVING STALE' : 'serving'} tone={m.blocked ? 'warn' : m.silentlyServed ? 'bad' : 'ok'} />
      </Readouts>
    </Demo>
  );
}
