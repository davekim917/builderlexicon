import { useState } from 'react';
import { Demo, Controls, Segmented, Btn, Readouts, Readout } from './kit';

export type SchemaMode = 'loose' | 'strict';
const METRICS = ['revenue', 'orders', 'aov'];
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export const CALLS: { args: Record<string, unknown>; corrected: Record<string, unknown> }[] = [
  { args: { metric: 'revenue', start_date: '2026-11-01', end_date: '2026-11-30' }, corrected: {} },
  { args: { metric: 'rev', start_date: '2026-11-01', end_date: '2026-11-30' }, corrected: { metric: 'revenue', start_date: '2026-11-01', end_date: '2026-11-30' } },
  { args: { metric: 'orders', date: 'last month' }, corrected: { metric: 'orders', start_date: '2026-11-01', end_date: '2026-11-30' } },
  { args: { metric: 'aov', start_date: '2026-11-01', end_date: '2026-11-30', limit_rows: 50 }, corrected: { metric: 'aov', start_date: '2026-11-01', end_date: '2026-11-30' } },
  { args: { metric: 'orders', start_date: '2026-10-01', end_date: '2026-10-31', grain: 'week' }, corrected: {} },
];

export function validateStrict(a: Record<string, unknown>): string[] {
  const errs: string[] = [];
  for (const k of Object.keys(a)) if (!['metric', 'start_date', 'end_date', 'grain'].includes(k)) errs.push(`unknown parameter "${k}" (additionalProperties: false)`);
  if (!METRICS.includes(String(a.metric))) errs.push(`metric must be one of ${METRICS.join(' | ')}`);
  for (const k of ['start_date', 'end_date']) if (typeof a[k] !== 'string' || !ISO.test(a[k] as string)) errs.push(`${k} is required as ISO-8601 YYYY-MM-DD`);
  if (a.grain !== undefined && !['day', 'week', 'month'].includes(String(a.grain))) errs.push('grain must be day | week | month');
  return errs;
}

/** Loose schema accepts any strings; the server then guesses: unknown metrics, unparsed dates and extra params fail silently. */
export function looseOutcome(a: Record<string, unknown>): string | null {
  if (!METRICS.includes(String(a.metric))) return `metric "${a.metric}" → silently fell back to default metric`;
  if (a.date !== undefined) return `date "${a.date}" ignored → silently used all-time range`;
  const extra = Object.keys(a).filter((k) => !['metric', 'start_date', 'end_date', 'grain'].includes(k));
  if (extra.length) return `invented param ${extra.join(', ')} silently ignored`;
  return null;
}

export function model(mode: SchemaMode) {
  const results = CALLS.map((c) => {
    if (mode === 'loose') {
      const silent = looseOutcome(c.args);
      return { ...c, status: silent ? ('silent' as const) : ('ok' as const), detail: silent ?? 'valid', errors: [] as string[] };
    }
    const errors = validateStrict(c.args);
    if (!errors.length) return { ...c, status: 'ok' as const, detail: 'valid typed JSON', errors };
    const fixed = validateStrict(c.corrected).length === 0;
    return { ...c, status: fixed ? ('corrected' as const) : ('rejected' as const), detail: fixed ? 'rejected → agent self-corrected' : 'rejected', errors };
  });
  return { results, silent: results.filter((r) => r.status === 'silent').length, validFinal: results.filter((r) => r.status === 'ok' || r.status === 'corrected').length };
}

export default function SchemaValidator() {
  const [mode, setMode] = useState<SchemaMode>('loose');
  const [ran, setRan] = useState(false);
  const m = model(mode);
  return (
    <Demo
      caption={
        !ran ? (
          <>A <code>query_metric</code> tool with a {mode} schema. Press “Simulate 5 LLM tool calls”.</>
        ) : mode === 'loose' ? (
          <>The loose schema accepted all 5 calls, but <b>{m.silent} of 5 failed silently</b> — a made-up metric, a free-text date and an invented parameter all returned plausible-looking wrong data.</>
        ) : (
          <>The strict schema rejected 3 calls with actionable errors; the agent fixed them on the next turn, so <b>{m.validFinal}/5</b> calls end as valid typed JSON and none fail silently.</>
        )
      }
    >
      <Controls>
        <Segmented label="Tool schema" value={mode} onChange={setMode} options={[{ value: 'loose', label: 'Loose (free-text strings)' }, { value: 'strict', label: 'Strict (enums + ISO dates + required)' }]} />
        <Btn onClick={() => setRan(true)}>▶ Simulate 5 LLM tool calls</Btn>
      </Controls>
      <ol className="calls">
        {m.results.map((r, i) => (
          <li key={i} data-status={ran ? r.status : 'pending'}>
            <code className="mono small">query_metric({JSON.stringify(r.args)})</code>
            <span className="small">
              {!ran ? '—' : r.status === 'ok' ? '✓ ' + r.detail : r.status === 'silent' ? '✗ ' + r.detail : `⟲ ${r.errors[0]} → ${JSON.stringify(r.corrected)}`}
            </span>
          </li>
        ))}
      </ol>
      <Readouts>
        <Readout label="Silent failures" value={ran ? m.silent : '—'} tone={!ran ? 'neutral' : m.silent ? 'bad' : 'ok'} />
        <Readout label="Valid typed calls" value={ran ? `${m.validFinal}/5` : '—'} tone={!ran ? 'neutral' : m.validFinal === 5 && mode === 'strict' ? 'ok' : 'warn'} />
      </Readouts>
    </Demo>
  );
}
