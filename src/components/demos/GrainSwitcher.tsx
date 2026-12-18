import { useState } from 'react';
import { Demo, Controls, Segmented, Readouts, Readout, Table, Code, fmtUsd } from './kit';

export type Grain = 'order' | 'item' | 'discount';

const ORDERS = [
  { id: 'A-101', total: 125, items: ['tee', 'cap'], codes: ['WELCOME10', 'FREESHIP'] },
  { id: 'B-102', total: 195, items: ['hoodie', 'socks'], codes: ['VIP15'] },
  { id: 'C-103', total: 100, items: ['jacket'], codes: ['WELCOME10', 'FREESHIP'] },
] as const;

const PK: Record<Grain, string[]> = {
  order: ['order_id'],
  item: ['order_id', 'line_no'],
  discount: ['order_id', 'line_no', 'discount_code'],
};

export function model(grain: Grain) {
  const rows: { order_id: string; line_no: number | '—'; sku: string; discount_code: string; order_total: number }[] = [];
  for (const o of ORDERS) {
    if (grain === 'order') {
      rows.push({ order_id: o.id, line_no: '—', sku: '—', discount_code: '—', order_total: o.total });
      continue;
    }
    o.items.forEach((sku, i) => {
      const codes = grain === 'discount' ? o.codes : ['—'];
      for (const c of codes) rows.push({ order_id: o.id, line_no: i + 1, sku, discount_code: c, order_total: o.total });
    });
  }
  const naiveSum = rows.reduce((a, r) => a + r.order_total, 0);
  const correct = ORDERS.reduce((a, o) => a + o.total, 0);
  return { rows, rowCount: rows.length, naiveSum, correct, inflation: naiveSum / correct - 1, pk: PK[grain], doubleCounted: naiveSum !== correct };
}

const LABEL: Record<Grain, string> = { order: '1 row per order', item: '1 row per order_item', discount: '1 row per order_item × discount_code' };

export default function GrainSwitcher() {
  const [grain, setGrain] = useState<Grain>('order');
  const m = model(grain);
  const head = ['order_id', 'line_no', 'sku', 'discount_code', 'order_total'];
  const pkIdx = m.pk.map((k) => head.indexOf(k));
  return (
    <Demo
      caption={
        m.doubleCounted ? (
          <>
            At <b>{LABEL[grain]}</b> each order’s total repeats on {m.rowCount} rows, so <code>SUM(order_total)</code> reports{' '}
            <b>{fmtUsd(m.naiveSum)}</b> — {Math.round(m.inflation * 100)}% more revenue than the {fmtUsd(m.correct)} the business
            actually booked. Aggregate back to one row per order before summing.
          </>
        ) : (
          <>
            At <b>1 row per order</b> the primary key is <code>order_id</code> and <code>SUM(order_total)</code> = <b>{fmtUsd(m.correct)}</b>,
            the true booked revenue. Switch to a finer grain to see the same sum silently double-count.
          </>
        )
      }
    >
      <Controls>
        <Segmented
          label="Table grain"
          value={grain}
          onChange={setGrain}
          options={[
            { value: 'order', label: 'per order' },
            { value: 'item', label: 'per order_item' },
            { value: 'discount', label: 'per item × discount' },
          ]}
        />
      </Controls>
      <Readouts>
        <Readout label="Rows" value={m.rowCount} />
        <Readout label="Primary key" value={m.pk.join(' + ')} />
        <Readout
          label="SUM(order_total)"
          value={fmtUsd(m.naiveSum)}
          tone={m.doubleCounted ? 'bad' : 'ok'}
          sub={m.doubleCounted ? `Double-counted! +${Math.round(m.inflation * 100)}%` : 'Correct'}
        />
      </Readouts>
      <Table head={head} rows={m.rows.map((r) => [r.order_id, r.line_no, r.sku, r.discount_code, fmtUsd(r.order_total)])} highlightCols={pkIdx} rowTone={() => (m.doubleCounted ? 'warn' : undefined)} />
      <Code label="Grain declaration">{`-- models/orders.yml\n${grain === 'order' ? '' : '! '}grain: ${LABEL[grain].replace('1 row', 'one row')}\ntests: [unique(${m.pk.join(', ')}), not_null(${m.pk[m.pk.length - 1]})]`}</Code>
    </Demo>
  );
}
