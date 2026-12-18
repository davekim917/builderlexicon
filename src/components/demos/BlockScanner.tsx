import { useState } from 'react';
import { Demo, Controls, Segmented, Slider, Readouts, Readout, Code } from './kit';

export type FilterStyle = 'bare' | 'wrapped';
export const BLOCKS = Array.from({ length: 24 }, (_, i) => {
  const y = 2025 + Math.floor(i / 12);
  const mo = (i % 12) + 1;
  return { i, label: `${y}-${String(mo).padStart(2, '0')}` };
});
const GB_PER_BLOCK = 42;

/** `from` is the index of the first month the query wants (22 = 2026-11). */
export function model(from: number, style: FilterStyle) {
  const wanted = BLOCKS.filter((b) => b.i >= from).length;
  const scanned = style === 'bare' ? wanted : BLOCKS.length;
  return { wanted, scanned, pruned: BLOCKS.length - scanned, pct: scanned / BLOCKS.length, gb: scanned * GB_PER_BLOCK };
}

export default function BlockScanner() {
  const [style, setStyle] = useState<FilterStyle>('bare');
  const [from, setFrom] = useState(22);
  const m = model(from, style);
  const lit = BLOCKS[from].label;
  const sql =
    style === 'bare'
      ? `SELECT SUM(amount) FROM events\nWHERE event_date >= '${lit}-01'          -- bare partition column ✓`
      : `SELECT SUM(amount) FROM events\n! WHERE DATE_TRUNC('month', event_date) >= '${lit}-01'\n-- function wraps the partition column → no pruning`;
  return (
    <Demo
      caption={
        style === 'bare' ? (
          <>
            Filtering on the bare <code>event_date</code> lets the engine skip <b>{m.pruned} of 24 blocks</b> and read only {m.scanned} (<b>{(m.pct * 100).toFixed(1)}% scanned</b>, {m.gb} GB).
          </>
        ) : (
          <>
            Wrapping <code>event_date</code> in <code>DATE_TRUNC</code> hides the partition column from the planner: all <b>24 blocks</b> are read (<b>100% scanned!</b>, {m.gb} GB) to return the same{' '}
            {m.wanted} months.
          </>
        )
      }
    >
      <Controls>
        <Segmented label="WHERE clause" value={style} onChange={setStyle} options={[{ value: 'bare', label: "event_date >= '…'" }, { value: 'wrapped', label: "DATE_TRUNC('month', event_date) >= '…'" }]} />
        <Slider label="Query months from" min={0} max={23} value={from} onChange={setFrom} format={(v) => BLOCKS[v].label} />
      </Controls>
      <div className="blocks" aria-label={`${m.scanned} of 24 blocks scanned`}>
        {BLOCKS.map((b) => {
          const needed = b.i >= from;
          const read = style === 'wrapped' || needed;
          return (
            <div key={b.i} className="block mono" data-read={read} data-needed={needed} title={b.label}>
              <span>{b.label.slice(2)}</span>
            </div>
          );
        })}
      </div>
      <Readouts>
        <Readout label="Blocks scanned" value={`${m.scanned} / 24`} tone={style === 'bare' ? 'ok' : 'bad'} />
        <Readout label="Scanned" value={`${(m.pct * 100).toFixed(1)}%`} tone={style === 'bare' ? 'ok' : 'bad'} />
        <Readout label="Bytes read" value={`${m.gb.toLocaleString('en-US')} GB`} />
      </Readouts>
      <Code>{sql}</Code>
    </Demo>
  );
}
