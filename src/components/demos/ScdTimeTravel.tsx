import { useState } from 'react';
import { Demo, Controls, Slider, Segmented, Toggle, Readouts, Readout, Table, fmtUsd } from './kit';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'] as const;
// Customer A upgrades Starter ($50) → Pro ($200) on Mar 15. One order on the 20th of each month.
const VERSIONS = [
  { plan: 'Starter', price: 50, valid_from: '2026-01-01', valid_to: '2026-03-15' },
  { plan: 'Pro', price: 200, valid_from: '2026-03-15', valid_to: '9999-12-31' },
];
const orderDate = (m: number) => `2026-0${m + 1}-20`;

export type ScdType = 1 | 2;

export function model(type: ScdType, keyOnlyJoin: boolean) {
  const rows = MONTHS.map((month, i) => {
    const date = orderDate(i);
    const truth = VERSIONS.find((v) => date >= v.valid_from && date < v.valid_to)!;
    let matched: typeof VERSIONS;
    if (type === 1) matched = [VERSIONS[1]]; // overwritten in place: only the current row exists
    else if (keyOnlyJoin) matched = VERSIONS; // join on customer_id alone → every version matches
    else matched = [truth];
    const revenue = matched.reduce((a, v) => a + v.price, 0);
    return { month, date, plan: matched.map((v) => v.plan).join(' + '), revenue, truth: truth.price, rowsMatched: matched.length };
  });
  const total = rows.reduce((a, r) => a + r.revenue, 0);
  const truthTotal = rows.reduce((a, r) => a + r.truth, 0);
  return { rows, total, truthTotal, dimRows: type === 1 ? 1 : 2 };
}

export default function ScdTimeTravel() {
  const [type, setType] = useState<ScdType>(1);
  const [month, setMonth] = useState(1);
  const [keyOnly, setKeyOnly] = useState(false);
  const m = model(type, keyOnly);
  const sel = m.rows[month];
  const wrong = sel.revenue !== sel.truth;
  return (
    <Demo
      caption={
        type === 1 ? (
          <>
            Type 1 overwrote the plan to Pro on Mar 15, so querying <b>{sel.month}</b> now reports <b>{fmtUsd(sel.revenue)}</b>
            {wrong ? <> — history is corrupted; the customer actually paid {fmtUsd(sel.truth)} then.</> : <>, which happens to be right only because {sel.month} is after the upgrade.</>}
          </>
        ) : keyOnly ? (
          <>
            Joining facts to the SCD2 table on <code>customer_id</code> alone matches both versions, so every order fans out to 2 rows: H1 revenue reads{' '}
            <b>{fmtUsd(m.total)}</b> instead of {fmtUsd(m.truthTotal)}.
          </>
        ) : (
          <>
            Type 2 keeps both versions and joins on <code>order_date &gt;= valid_from AND order_date &lt; valid_to</code>: <b>{sel.month}</b> correctly shows{' '}
            <b>{fmtUsd(sel.revenue)}</b> ({sel.plan}), and H1 totals {fmtUsd(m.total)}.
          </>
        )
      }
    >
      <Controls>
        <Segmented label="Dimension strategy" value={type} onChange={setType} options={[{ value: 1, label: 'SCD Type 1 (overwrite)' }, { value: 2, label: 'SCD Type 2 (history)' }]} />
        <Slider label="As-of month" min={0} max={5} value={month} onChange={setMonth} format={(v) => `${MONTHS[v]} 20, 2026`} />
        {type === 2 && <Toggle label="Join on customer_id only" checked={keyOnly} onChange={setKeyOnly} hint="the common agent bug" />}
      </Controls>
      <Readouts>
        <Readout label={`${sel.month} revenue`} value={fmtUsd(sel.revenue)} tone={wrong ? 'bad' : 'ok'} sub={wrong ? `truth ${fmtUsd(sel.truth)}` : 'matches history'} />
        <Readout label="H1 revenue" value={fmtUsd(m.total)} tone={m.total !== m.truthTotal ? 'bad' : 'ok'} sub={`truth ${fmtUsd(m.truthTotal)}`} />
        <Readout label="dim_customer rows" value={m.dimRows} />
      </Readouts>
      <Table
        head={['plan', 'price', 'valid_from', 'valid_to']}
        rows={(type === 1 ? [VERSIONS[1]] : VERSIONS).map((v) => [v.plan, fmtUsd(v.price), type === 1 ? '—' : v.valid_from, type === 1 ? '—' : v.valid_to])}
      />
      <div className="timeline">
        {m.rows.map((r, i) => (
          <button key={r.month} type="button" className="tl-cell press" data-active={i === month} data-tone={r.revenue !== r.truth ? 'bad' : 'ok'} onClick={() => setMonth(i)} aria-label={`${r.month}: ${fmtUsd(r.revenue)}`}>
            <span className="mono small">{r.month}</span>
            <span className="tabular mono">{fmtUsd(r.revenue)}</span>
          </button>
        ))}
      </div>
    </Demo>
  );
}
