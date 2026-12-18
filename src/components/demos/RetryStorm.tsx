import { useState } from 'react';
import { Demo, Controls, Segmented, Btn, Readouts, Readout, Code, fmtUsd } from './kit';

export type WriteMode = 'naive' | 'idempotent';
const PARTITION_ROWS = 1_200;
const PARTITION_REVENUE = 48_250;

export function model(runs: number, mode: WriteMode) {
  const copies = mode === 'naive' ? runs : runs > 0 ? 1 : 0;
  return { runs, rows: copies * PARTITION_ROWS, revenue: copies * PARTITION_REVENUE, duplicated: copies > 1, truthRows: runs ? PARTITION_ROWS : 0, truthRevenue: runs ? PARTITION_REVENUE : 0 };
}

const SQL: Record<WriteMode, string> = {
  naive: `INSERT INTO fct_daily_orders
SELECT * FROM stg_orders
WHERE order_date = '2026-12-01';   -- appends again on every retry`,
  idempotent: `BEGIN;
DELETE FROM fct_daily_orders WHERE order_date = :ds;  -- :ds = '2026-12-01'
INSERT INTO fct_daily_orders
SELECT * FROM stg_orders WHERE order_date = :ds;
COMMIT;`,
};

export default function RetryStorm() {
  const [mode, setMode] = useState<WriteMode>('naive');
  const [runs, setRuns] = useState(0);
  const m = model(runs, mode);
  return (
    <Demo
      caption={
        runs === 0 ? (
          <>Nothing loaded yet. Press “Run job” a few times — schedulers retry on timeouts, and humans re-run failed days.</>
        ) : m.duplicated ? (
          <>
            {runs} runs of a bare <code>INSERT</code> appended the same day {runs} times: <b>{m.rows.toLocaleString('en-US')} rows</b> and <b>{fmtUsd(m.revenue)}</b> of
            “revenue” for a day that really had {fmtUsd(m.truthRevenue)}.
          </>
        ) : (
          <>
            {runs === 1 ? 'One run' : `${runs} runs`} of <code>{mode === 'naive' ? 'INSERT' : 'DELETE + INSERT'}</code> leave exactly{' '}
            <b>{m.rows.toLocaleString('en-US')} rows</b> and <b>{fmtUsd(m.revenue)}</b>
            {mode === 'idempotent' ? ' — retries replace the partition instead of stacking copies.' : '. Retry once more and watch it double.'}
          </>
        )
      }
    >
      <Controls>
        <Segmented
          label="Write pattern"
          value={mode}
          onChange={(v) => {
            setMode(v);
            setRuns(0);
          }}
          options={[
            { value: 'naive', label: 'Naive INSERT' },
            { value: 'idempotent', label: 'DELETE + INSERT / MERGE' },
          ]}
        />
        <div className="btn-row">
          <Btn onClick={() => setRuns((r) => r + 1)}>▶ Run job for 2026-12-01</Btn>
          <Btn variant="ghost" onClick={() => setRuns(0)}>
            Reset
          </Btn>
        </div>
      </Controls>
      <Readouts>
        <Readout label="Runs" value={`${runs}×`} />
        <Readout label="Rows in partition" value={m.rows.toLocaleString('en-US')} tone={m.duplicated ? 'bad' : runs ? 'ok' : 'neutral'} sub={runs ? `truth ${m.truthRows.toLocaleString('en-US')}` : undefined} />
        <Readout label="Daily revenue" value={fmtUsd(m.revenue)} tone={m.duplicated ? 'bad' : runs ? 'ok' : 'neutral'} sub={m.duplicated ? `${runs}× inflated` : undefined} />
      </Readouts>
      <div className="stack-viz" aria-hidden="true">
        {Array.from({ length: Math.min(m.rows / PARTITION_ROWS, 12) }, (_, i) => (
          <span key={i} className="stack-block" data-tone={i > 0 ? 'bad' : 'ok'} />
        ))}
        {m.rows / PARTITION_ROWS > 12 && <span className="mono small">+{m.rows / PARTITION_ROWS - 12}</span>}
      </div>
      <Code>{SQL[mode]}</Code>
    </Demo>
  );
}
