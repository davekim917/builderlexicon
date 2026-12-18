import { useState } from 'react';
import { Demo, Controls, Btn, Panel, Readouts, Readout, Table } from './kit';

export type Op = 'insert' | 'update' | 'delete' | 'poll';
type Row = { id: number; status: string; updated: number };
const FLOW = ['placed', 'shipped', 'delivered'];

export function model(ops: Op[]) {
  let source: Row[] = [
    { id: 1001, status: 'placed', updated: 0 },
    { id: 1002, status: 'shipped', updated: 0 },
    { id: 1003, status: 'placed', updated: 0 },
  ];
  let polled: Row[] = source.map((r) => ({ ...r }));
  const cdc = new Map<number, Row & { deleted: boolean }>(source.map((r) => [r.id, { ...r, deleted: false }]));
  const log: { lsn: number; op: 'c' | 'u' | 'd'; id: number; status?: string }[] = [];
  let lastPoll = 0;
  let clock = 0;
  let nextId = 1004;
  let lsn = 100;
  for (const op of ops) {
    clock++;
    if (op === 'insert') {
      const r = { id: nextId++, status: 'placed', updated: clock };
      source = [...source, r];
      log.push({ lsn: ++lsn, op: 'c', id: r.id, status: r.status });
      cdc.set(r.id, { ...r, deleted: false });
    } else if (op === 'update') {
      const target = source.find((r) => r.status !== 'delivered');
      if (target) {
        const status = FLOW[Math.min(FLOW.indexOf(target.status) + 1, FLOW.length - 1)];
        source = source.map((r) => (r.id === target.id ? { ...r, status, updated: clock } : r));
        log.push({ lsn: ++lsn, op: 'u', id: target.id, status });
        cdc.set(target.id, { ...target, status, updated: clock, deleted: false });
      }
    } else if (op === 'delete') {
      const target = source[0];
      if (target) {
        source = source.slice(1);
        log.push({ lsn: ++lsn, op: 'd', id: target.id });
        const prev = cdc.get(target.id)!;
        cdc.set(target.id, { ...prev, deleted: true, updated: clock });
      }
    } else {
      // updated_at poll: upserts rows changed since the last poll; deleted rows are invisible to it.
      for (const r of source.filter((r) => r.updated > lastPoll)) {
        polled = polled.some((p) => p.id === r.id) ? polled.map((p) => (p.id === r.id ? { ...r } : p)) : [...polled, { ...r }];
      }
      lastPoll = clock;
    }
  }
  const sourceIds = new Set(source.map((r) => r.id));
  const ghosts = polled.filter((p) => !sourceIds.has(p.id)).length;
  const pollStale = polled.filter((p) => sourceIds.has(p.id) && source.find((s) => s.id === p.id)!.status !== p.status).length + source.filter((s) => !polled.some((p) => p.id === s.id)).length;
  const cdcRows = [...cdc.values()].sort((a, b) => a.id - b.id);
  return { source, polled: [...polled].sort((a, b) => a.id - b.id), cdcRows, log, ghosts, pollStale, sourceIds };
}

export default function CdcComparator() {
  const [ops, setOps] = useState<Op[]>([]);
  const m = model(ops);
  const push = (op: Op) => setOps((o) => [...o, op]);
  const lastDelete = [...m.log].reverse().find((l) => l.op === 'd');
  return (
    <Demo
      caption={
        m.ghosts > 0 ? (
          <>
            The source hard-deleted order {lastDelete?.id}. The hourly <code>updated_at</code> poll can’t see a row that no longer exists, so the warehouse keeps{' '}
            <b>{m.ghosts} ghost row{m.ghosts > 1 ? 's' : ''}</b> forever. CDC emitted <code>op: "d"</code> and soft-deleted it.
          </>
        ) : m.pollStale > 0 ? (
          <>CDC applied every change instantly from the log; the poller is <b>{m.pollStale} change{m.pollStale > 1 ? 's' : ''} behind</b> until the next hourly poll. Try a hard delete, then poll.</>
        ) : ops.length ? (
          <>Both copies agree for now. Hard-delete a row and run the poll to see where polling breaks.</>
        ) : (
          <>Three orders, replicated two ways. Insert, update and hard-delete rows, then run the hourly poll.</>
        )
      }
    >
      <Controls>
        <div className="btn-row">
          <Btn onClick={() => push('insert')}>Insert order</Btn>
          <Btn onClick={() => push('update')}>Update status</Btn>
          <Btn onClick={() => push('delete')}>Hard delete row</Btn>
          <Btn variant="ghost" onClick={() => push('poll')}>
            ⏱ Run hourly poll
          </Btn>
          <Btn variant="ghost" onClick={() => setOps([])}>
            Reset
          </Btn>
        </div>
      </Controls>
      <div className="demo-cols3">
        <Panel title="Source OLTP · orders">
          <Table head={['id', 'status']} rows={m.source.map((r) => [r.id, r.status])} />
        </Panel>
        <Panel title="Warehouse · updated_at poll" tone={m.ghosts ? 'bad' : m.pollStale ? 'warn' : 'ok'}>
          <Table head={['id', 'status']} rows={m.polled.map((r) => [r.id, m.sourceIds.has(r.id) ? r.status : `${r.status} 👻`])} rowTone={(i) => (m.sourceIds.has(m.polled[i].id) ? undefined : 'bad')} />
        </Panel>
        <Panel title="Warehouse · CDC stream" tone="ok">
          <Table head={['id', 'status', 'is_deleted']} rows={m.cdcRows.map((r) => [r.id, r.status, String(r.deleted)])} rowTone={(i) => (m.cdcRows[i].deleted ? 'warn' : undefined)} />
        </Panel>
      </div>
      <Readouts>
        <Readout label="Ghost rows (poll)" value={m.ghosts} tone={m.ghosts ? 'bad' : 'ok'} />
        <Readout label="CDC events" value={m.log.length} sub={m.log.length ? m.log.slice(-3).map((l) => `${l.op}:${l.id}`).join(' ') : 'lsn 100'} />
      </Readouts>
    </Demo>
  );
}
