import { useState } from 'react';
import { Demo, Controls, Segmented, Slider, Readouts, Readout } from './kit';

export type Mode = 'vector' | 'bm25' | 'hybrid';
export type QueryId = 'err' | 'refunds' | 'scd2';

export const DOCS: Record<string, { title: string; kind: 'prose' | 'table' | 'code' }> = {
  runbook: { title: 'Runbook: ERR_4092 upstream timeout', kind: 'prose' },
  timeouts: { title: 'General timeout troubleshooting', kind: 'prose' },
  latency: { title: 'Network latency FAQ', kind: 'prose' },
  refundPolicy: { title: 'Refund policy & process', kind: 'prose' },
  refundModel: { title: 'fct_refunds.sql model', kind: 'code' },
  returns: { title: 'Returns & exchanges guide', kind: 'prose' },
  scdConfig: { title: 'Snapshot config: SCD2 tables', kind: 'table' },
  lookback: { title: 'Incremental lookback windows', kind: 'prose' },
  history: { title: 'Customer history modeling', kind: 'prose' },
};

export const QUERIES: Record<QueryId, { text: string; gold: string; vector: Record<string, number>; bm25: Record<string, number> }> = {
  err: { text: 'ERR_4092 timeout', gold: 'runbook', vector: { timeouts: 0.83, runbook: 0.71, latency: 0.69, history: 0.41 }, bm25: { runbook: 14.2, latency: 3.4, timeouts: 3.1 } },
  refunds: { text: 'how do we handle refunds?', gold: 'refundPolicy', vector: { refundPolicy: 0.88, returns: 0.81, refundModel: 0.62 }, bm25: { refundModel: 7.9, refundPolicy: 6.8, returns: 2.2 } },
  scd2: { text: 'SCD2 lookback', gold: 'scdConfig', vector: { lookback: 0.84, scdConfig: 0.8, history: 0.78 }, bm25: { scdConfig: 9.6, history: 2.1, lookback: 1.8 } },
};

const rank = (scores: Record<string, number>) => Object.entries(scores).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([id]) => id);

/** Reciprocal Rank Fusion with k = 60. */
export function rrf(lists: string[][], k = 60) {
  const s = new Map<string, number>();
  for (const l of lists) l.forEach((id, i) => s.set(id, (s.get(id) ?? 0) + 1 / (k + i + 1)));
  return [...s.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([id, v]) => ({ id, score: v }));
}

export function model(q: QueryId, mode: Mode, chunkTokens: number) {
  const Q = QUERIES[q];
  let ranked: { id: string; score: number }[];
  if (mode === 'vector') ranked = rank(Q.vector).map((id) => ({ id, score: Q.vector[id] }));
  else if (mode === 'bm25') ranked = rank(Q.bm25).map((id) => ({ id, score: Q.bm25[id] }));
  else ranked = rrf([rank(Q.vector), rank(Q.bm25)]);
  const top = ranked.slice(0, 3).map((r) => {
    const doc = DOCS[r.id];
    const flag = chunkTokens < 300 && doc.kind !== 'prose' ? (doc.kind === 'table' ? 'table header cut off' : 'code block split mid-query') : chunkTokens > 600 ? 'diluted: chunk mixes unrelated sections' : null;
    return { ...r, title: doc.title, flag, gold: r.id === Q.gold };
  });
  const goldRank = ranked.findIndex((r) => r.id === Q.gold) + 1;
  const goldTop = top.find((t) => t.gold);
  return { top, goldRank: goldRank || null, usable: Boolean(goldTop && !goldTop.flag) };
}

export default function RetrievalComparator() {
  const [q, setQ] = useState<QueryId>('err');
  const [mode, setMode] = useState<Mode>('vector');
  const [chunk, setChunk] = useState(450);
  const m = model(q, mode, chunk);
  const gold = DOCS[QUERIES[q].gold].title;
  return (
    <Demo
      caption={
        <>
          {mode === 'vector' && q === 'err' ? <>Vector-only search ranks generic “timeout” docs above the exact error code: the runbook lands at <b>#{m.goldRank}</b>. </> : m.goldRank === 1 ? <>{mode === 'hybrid' ? 'Hybrid RRF' : mode === 'bm25' ? 'BM25' : 'Vector search'} puts “{gold}” at <b>#1</b>. </> : <>“{gold}” ranks <b>#{m.goldRank ?? '—'}</b>. </>}
          {chunk < 300 ? <>At {chunk}-token chunks, tables and code are sliced mid-structure.</> : chunk > 600 ? <>At {chunk}-token chunks, each hit drags in unrelated sections.</> : <>{chunk}-token structure-aware chunks keep each section intact.</>}
        </>
      }
    >
      <Controls>
        <Segmented label="Query" value={q} onChange={setQ} options={(Object.keys(QUERIES) as QueryId[]).map((id) => ({ value: id, label: `“${QUERIES[id].text}”` }))} />
        <Segmented label="Retrieval" value={mode} onChange={setMode} options={[{ value: 'vector', label: 'Vector-only' }, { value: 'bm25', label: 'BM25-only' }, { value: 'hybrid', label: 'Hybrid (RRF)' }]} />
        <Slider label="Chunk size" min={150} max={800} step={25} value={chunk} onChange={setChunk} format={(v) => `${v} tokens`} />
      </Controls>
      <ol className="hits">
        {m.top.map((t, i) => (
          <li key={t.id} data-gold={t.gold} data-flag={Boolean(t.flag)}>
            <span className="mono tiny">#{i + 1}</span>
            <span className="hit-title">
              {t.title} {t.gold && <span className="mono tiny gold">answer</span>}
            </span>
            <span className="mono tiny tabular muted">{mode === 'hybrid' ? t.score.toFixed(4) : mode === 'bm25' ? t.score.toFixed(1) : t.score.toFixed(2)}</span>
            {t.flag && <span className="mono tiny flag">⚠ {t.flag}</span>}
          </li>
        ))}
      </ol>
      <Readouts>
        <Readout label="Answer chunk rank" value={m.goldRank ? `#${m.goldRank}` : 'missed'} tone={m.goldRank === 1 ? 'ok' : m.goldRank && m.goldRank <= 3 ? 'warn' : 'bad'} />
        <Readout label="Usable context" value={m.usable ? 'yes' : 'no'} tone={m.usable ? 'ok' : 'bad'} />
      </Readouts>
    </Demo>
  );
}
