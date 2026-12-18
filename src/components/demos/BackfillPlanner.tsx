import { useRef, useState } from 'react';
import { Demo, Controls, Slider, Segmented, Readouts, Readout, Meter } from './kit';

const DAYS = 14;
export const DOWNSTREAM = ['stg_orders', 'fct_orders', 'mart_revenue', 'mart_retention', 'exec_dashboard'];
const MIN_PER_DAY = 6; // warehouse minutes to rebuild one daily partition at 1 worker

export function model(start: number, end: number, workers: number, chunkDays: 1 | 7) {
  const days = end - start + 1;
  const tasks = Math.ceil(days / chunkDays);
  const parallel = Math.min(workers, tasks);
  const waves = Math.ceil(tasks / parallel);
  const daysPerTask = Math.min(chunkDays, days); // a short range yields a partial chunk
  // Slot load: ~15% of warehouse slots per concurrent 1-day task, rising to ~40% for a full 7-day chunk.
  const load = parallel * (0.15 + ((daysPerTask - 1) / 6) * 0.25);
  const minutes = waves * daysPerTask * MIN_PER_DAY * (load > 1 ? load : 1);
  const cascade = days * DOWNSTREAM.length;
  return { days, tasks, parallel, waves, load, minutes, cascade, status: load > 1 ? 'bad' : load > 0.6 ? 'warn' : 'ok' } as const;
}

const label = (i: number) => `Dec ${i + 1}`;

export default function BackfillPlanner() {
  const [range, setRange] = useState<[number, number]>([0, 9]);
  const [workers, setWorkers] = useState(2);
  const [chunk, setChunk] = useState<1 | 7>(1);
  const anchor = useRef<number | null>(null);
  const m = model(range[0], range[1], workers, chunk);

  const dayFromEvent = (e: React.PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-day]') as HTMLElement | null;
    return el ? Number(el.dataset.day) : null;
  };
  return (
    <Demo
      caption={
        <>
          Backfilling <b>{label(range[0])} → {label(range[1])}</b> queues {m.days} partitions as {m.tasks} task{m.tasks === 1 ? '' : 's'} in {m.waves} wave{m.waves === 1 ? '' : 's'} at{' '}
          {m.parallel} parallel. Warehouse load sits at <b>{Math.round(m.load * 100)}%</b>
          {m.status === 'bad' ? ' — live SLA jobs will be starved; cap concurrency at 2–4.' : m.status === 'warn' ? ' — tight; watch live SLAs.' : ' — live jobs keep headroom.'} Then{' '}
          {DOWNSTREAM.length} downstream models must rebuild the same range ({m.cascade} partition rebuilds).
        </>
      }
    >
      <Controls>
        <Slider label="Concurrency" min={1} max={8} value={workers} onChange={setWorkers} format={(v) => `${v} worker${v === 1 ? '' : 's'}`} />
        <Segmented label="Chunk size" value={chunk} onChange={setChunk} options={[{ value: 1, label: '1 day' }, { value: 7, label: '7 days' }]} />
      </Controls>
      <div
        className="part-grid"
        role="group"
        aria-label="Partition range — drag or click two days"
        onPointerDown={(e) => {
          const d = dayFromEvent(e);
          if (d === null) return;
          (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
          anchor.current = d;
          setRange([d, d]);
        }}
        onPointerMove={(e) => {
          if (anchor.current === null) return;
          const d = dayFromEvent(e);
          if (d !== null) setRange([Math.min(anchor.current, d), Math.max(anchor.current, d)]);
        }}
        onPointerUp={() => (anchor.current = null)}
        onPointerLeave={() => (anchor.current = null)}
      >
        {Array.from({ length: DAYS }, (_, i) => (
          <button
            key={i}
            type="button"
            data-day={i}
            className="part-cell mono"
            aria-pressed={i >= range[0] && i <= range[1]}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setRange(([s, en]) => (s === en && i !== s ? [Math.min(s, i), Math.max(s, i)] : [i, i]));
              }
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <Meter label="Warehouse slot load" right={`${Math.round(m.load * 100)}%`} value={Math.min(m.load, 1.5)} max={1.5} tone={m.status} />
      <Readouts>
        <Readout label="Partitions queued" value={m.days} />
        <Readout label="Tasks × waves" value={`${m.tasks} × ${m.waves}`} />
        <Readout label="Est. wall time" value={`${Math.round(m.minutes)} min`} tone={m.status} />
      </Readouts>
      <ol className="dag-chain mono small" aria-label="Downstream cascade">
        {DOWNSTREAM.map((d) => (
          <li key={d}>
            {d} <span className="muted tabular">×{m.days}</span>
          </li>
        ))}
      </ol>
    </Demo>
  );
}
