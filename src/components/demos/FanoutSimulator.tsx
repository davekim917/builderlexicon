import { useState } from 'react';
import { Demo, Controls, Slider, Segmented, Readouts, Readout, Code, Panel, fmtUsd } from './kit';

export type JoinMode = 'naive' | 'cte';
const ORDERS = 3;
const SHIPPING_FEE = 10;

export function model(itemsPerOrder: number, mode: JoinMode) {
  const rowsBefore = ORDERS;
  const rowsAfter = mode === 'naive' ? ORDERS * itemsPerOrder : ORDERS;
  const shipping = rowsAfter * SHIPPING_FEE;
  const correct = ORDERS * SHIPPING_FEE;
  return { rowsBefore, rowsAfter, shipping, correct, inflated: shipping !== correct, multiplier: rowsAfter / rowsBefore };
}

const NAIVE = `SELECT SUM(o.shipping_fee)   AS shipping,
       COUNT(*)              AS orders
FROM orders o
LEFT JOIN order_items i ON i.order_id = o.id`;

const CTE = `- SELECT SUM(o.shipping_fee) FROM orders o
- LEFT JOIN order_items i ON i.order_id = o.id
+ WITH items AS (            -- aggregate the "many" side first
+   SELECT order_id, COUNT(*) AS item_count
+   FROM order_items GROUP BY 1)
+ SELECT SUM(o.shipping_fee), COUNT(*)
+ FROM orders o LEFT JOIN items i ON i.order_id = o.id`;

export default function FanoutSimulator() {
  const [items, setItems] = useState(1);
  const [mode, setMode] = useState<JoinMode>('naive');
  const m = model(items, mode);
  return (
    <Demo
      caption={
        mode === 'naive' ? (
          items === 1 ? (
            <>With one item per order the naive join looks fine: 3 rows, {fmtUsd(m.shipping)} shipping. Drag the slider — real orders have several items.</>
          ) : (
            <>
              Each order now matches {items} item rows, so the join returns <b>{m.rowsAfter} rows</b> and <code>SUM(shipping_fee)</code> reports{' '}
              <b>{fmtUsd(m.shipping)}</b> instead of {fmtUsd(m.correct)} — a {m.multiplier}× fanout. <code>SELECT DISTINCT</code> would not fix the sum.
            </>
          )
        ) : (
          <>
            Pre-aggregating <code>order_items</code> to one row per order keeps the join 1:1: <b>{m.rowsAfter} rows</b> in, {m.rowsAfter} rows out, and shipping
            stays <b>{fmtUsd(m.shipping)}</b> no matter how many items each order has.
          </>
        )
      }
    >
      <Controls>
        <Slider label="Items per order" min={1} max={5} value={items} onChange={setItems} />
        <Segmented
          label="Join strategy"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'naive', label: 'Naive LEFT JOIN' },
            { value: 'cte', label: 'Pre-aggregated CTE' },
          ]}
        />
      </Controls>
      <Readouts>
        <Readout label="Rows before join" value={m.rowsBefore} />
        <Readout label="Rows after join" value={m.rowsAfter} tone={m.rowsAfter !== m.rowsBefore ? 'bad' : 'ok'} sub={m.rowsAfter !== m.rowsBefore ? `${m.multiplier}× fanout` : 'row count stable'} />
        <Readout label="SUM(shipping_fee)" value={fmtUsd(m.shipping)} tone={m.inflated ? 'bad' : 'ok'} sub={m.inflated ? `should be ${fmtUsd(m.correct)}` : 'correct'} />
      </Readouts>
      <Panel title={mode === 'naive' ? 'query.sql' : 'fix.diff'}>
        <Code>{mode === 'naive' ? NAIVE : CTE}</Code>
      </Panel>
    </Demo>
  );
}
