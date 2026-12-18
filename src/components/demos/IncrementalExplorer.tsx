import { useState } from 'react';
import { Demo, Controls, Slider, Segmented, Readouts, Readout, Meter, fmtInt } from './kit';

export type Strategy = 'full' | 'incremental';
const HISTORY_DAYS = 730;
const ROWS_PER_SEC = 25_000_000;
const LATE_UPDATES_PER_DAY = 40_000;
/** Share of updates that land within N days of the row's previous load (sample distribution). */
export const LATE_CDF = [0.86, 0.95, 0.985, 0.997, 0.999, 0.9995, 0.9998, 1];

export function model(historyM: number, lookbackDays: number, strategy: Strategy) {
  const history = historyM * 1_000_000;
  const daily = history / HISTORY_DAYS;
  const scanned = strategy === 'full' ? history : daily * (1 + lookbackDays);
  const seconds = scanned / ROWS_PER_SEC;
  const missedShare = strategy === 'full' ? 0 : 1 - LATE_CDF[Math.min(lookbackDays, LATE_CDF.length - 1)];
  const missedPerDay = missedShare * LATE_UPDATES_PER_DAY;
  return { history, scanned, seconds, missedShare, missedPerDay, savings: 1 - scanned / history, status: missedShare > 0.005 ? 'bad' : missedShare > 0 ? 'warn' : 'ok' } as const;
}

const fmtRows = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : fmtInt(n));
const fmtTime = (s: number) => (s >= 60 ? `${(s / 60).toFixed(1)} min` : `${s.toFixed(1)} s`);

export default function IncrementalExplorer() {
  const [historyM, setHistoryM] = useState(200);
  const [lookback, setLookback] = useState(0);
  const [strategy, setStrategy] = useState<Strategy>('incremental');
  const m = model(historyM, lookback, strategy);
  const full = model(historyM, lookback, 'full');
  return (
    <Demo
      caption={
        strategy === 'full' ? (
          <>A full refresh rescans all <b>{fmtRows(m.history)}</b> rows every run (~{fmtTime(m.seconds)}) — always complete, rarely affordable at this size.</>
        ) : m.status === 'bad' ? (
          <>
            Incremental with a <b>{lookback}-day</b> lookback scans only {fmtRows(m.scanned)} rows, but silently misses <b>{fmtInt(m.missedPerDay)} late updates/day</b>{' '}
            ({(m.missedShare * 100).toFixed(1)}%) that arrive after the high-water mark.
          </>
        ) : (
          <>
            A <b>{lookback}-day</b> lookback MERGE scans {fmtRows(m.scanned)} rows ({(m.savings * 100).toFixed(1)}% less than a full refresh) and catches{' '}
            {(100 - m.missedShare * 100).toFixed(2)}% of late updates — a clean upsert on <code>unique_key</code>.
          </>
        )
      }
    >
      <Controls>
        <Slider label="Total history" min={10} max={500} step={10} value={historyM} onChange={setHistoryM} format={(v) => `${v}M rows`} />
        <Slider label="Lookback window" min={0} max={7} value={lookback} onChange={setLookback} format={(v) => `${v} day${v === 1 ? '' : 's'}`} />
        <Segmented label="Materialization" value={strategy} onChange={setStrategy} options={[{ value: 'full', label: 'Full refresh' }, { value: 'incremental', label: 'Incremental (MERGE)' }]} />
      </Controls>
      <div className="meters">
        <Meter label="Rows scanned · full refresh" right={fmtRows(full.scanned)} value={full.scanned} max={full.scanned} tone="neutral" />
        <Meter label={`Rows scanned · ${strategy === 'full' ? 'this run' : 'incremental'}`} right={fmtRows(m.scanned)} value={m.scanned} max={full.scanned} tone="accent" />
      </div>
      <Readouts>
        <Readout label="Est. query time" value={fmtTime(m.seconds)} />
        <Readout label="Compute saved" value={`${(m.savings * 100).toFixed(1)}%`} tone={m.savings > 0 ? 'ok' : 'neutral'} />
        <Readout label="Late updates missed / day" value={fmtInt(m.missedPerDay)} tone={m.status} sub={m.status === 'bad' ? 'Missed late updates!' : m.status === 'warn' ? 'long-tail only' : 'clean upsert'} />
      </Readouts>
    </Demo>
  );
}
