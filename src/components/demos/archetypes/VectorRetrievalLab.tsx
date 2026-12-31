import { useState } from 'react';
import type { VectorRetrievalLabConfig } from '../../../data/types';
import { Controls, Readout, Readouts, Segmented, Slider, Summary, Toggle } from '../kit';

type Candidate = VectorRetrievalLabConfig['queries'][number]['candidates'][number];

export type FusionMode = 'linear' | 'rrf';
export const RRF_K = 60;

/**
 * Fuse lexical (BM25) and dense scores (alpha 0 = BM25 only, 1 = dense only), optionally reranking top-k.
 * - `linear`: score blend `(1 - alpha) * bm25 + alpha * dense`.
 * - `rrf`: Reciprocal Rank Fusion `2 * ((1 - alpha) / (k + rank_bm25) + alpha / (k + rank_dense))`,
 *   matching textbook `1 / (k + rank_bm25) + 1 / (k + rank_dense)` at `alpha = 0.5`.
 */
export function rankCandidates(
  cands: readonly Candidate[],
  alpha: number,
  topK: number,
  rerank: boolean,
  fusion: FusionMode = 'linear',
  rrfK = RRF_K,
) {
  const bm25Order = [...cands].sort((a, b) => b.bm25Score - a.bm25Score || a.id.localeCompare(b.id));
  const denseOrder = [...cands].sort((a, b) => b.denseScore - a.denseScore || a.id.localeCompare(b.id));
  const bm25Rank = new Map(bm25Order.map((c, i) => [c.id, i + 1]));
  const denseRank = new Map(denseOrder.map((c, i) => [c.id, i + 1]));

  const fused = cands
    .map((c) => {
      const rBm25 = bm25Rank.get(c.id)!;
      const rDense = denseRank.get(c.id)!;
      const score =
        fusion === 'rrf'
          ? 2 * ((1 - alpha) / (rrfK + rBm25) + alpha / (rrfK + rDense))
          : (1 - alpha) * c.bm25Score + alpha * c.denseScore;
      return { c, score, bm25Rank: rBm25, denseRank: rDense };
    })
    .sort((a, b) => b.score - a.score || a.c.id.localeCompare(b.c.id));
  const k = Math.min(topK, fused.length);
  const head = fused.slice(0, k);
  const ranked = rerank ? [...head].sort((a, b) => b.c.rerankScore - a.c.rerankScore || a.c.id.localeCompare(b.c.id)) : head;
  const relevantTotal = cands.filter((c) => c.relevant).length;
  const hits = ranked.filter((r) => r.c.relevant).length;
  return {
    ranked,
    precision: k ? (100 * hits) / k : 0,
    recall: relevantTotal ? (100 * hits) / relevantTotal : 100,
    top1Relevant: Boolean(ranked[0]?.c.relevant),
  };
}

/** BM25 vs. dense vs. hybrid retrieval playground with RRF and an optional cross-encoder reranker. */
export default function VectorRetrievalLab({ config }: { config: VectorRetrievalLabConfig }) {
  const [queryId, setQueryId] = useState(config.queries[0].id);
  const [alpha, setAlpha] = useState(config.defaultAlpha);
  const [topK, setTopK] = useState(config.defaultTopK);
  const [rerank, setRerank] = useState(false);
  const [useRrf, setUseRrf] = useState(() => /\b(rrf|reciprocal rank fusion)\b/i.test(config.caption));
  const q = config.queries.find((x) => x.id === queryId) ?? config.queries[0];
  const maxK = Math.max(...config.queries.map((x) => x.candidates.length));
  const fusion: FusionMode = useRrf ? 'rrf' : 'linear';
  const r = rankCandidates(q.candidates, alpha, topK, rerank, fusion);
  const mixLabel = alpha <= 0 ? 'BM25 only' : alpha >= 1 ? 'dense only' : `hybrid ${(100 * (1 - alpha)).toFixed(0)}/${(100 * alpha).toFixed(0)}`;
  return (
    <>
      <Controls>
        {config.queries.length > 1 && <Segmented label="Query" value={q.id} onChange={setQueryId} options={config.queries.map((x) => ({ value: x.id, label: x.id }))} />}
        <Slider label="α (0 lexical, 1 semantic)" min={0} max={1} step={0.05} value={alpha} onChange={setAlpha} format={() => mixLabel} />
        <Slider label="top-k" min={1} max={maxK} value={topK} onChange={setTopK} />
        <Toggle label={`Reciprocal Rank Fusion (k = ${RRF_K})`} checked={useRrf} onChange={setUseRrf} />
        <Toggle label="Cross-encoder reranker" checked={rerank} onChange={setRerank} />
      </Controls>
      <p className="small mono query-line">
        <span className="muted">query ›</span> {q.queryText}
      </p>
      <ol className="hits-list" aria-label="Retrieved chunks">
        {r.ranked.map(({ c, score, bm25Rank, denseRank }, i) => (
          <li key={c.id} data-relevant={c.relevant}>
            <span className="mono tabular hit-rank">#{i + 1}</span>
            <span className="hit-snippet">{c.snippet}</span>
            <span className="mono tabular tiny hit-scores">
              {useRrf
                ? `rrf ${score.toFixed(4)} · bm25 #${bm25Rank} (${c.bm25Score.toFixed(2)}) · dense #${denseRank} (${c.denseScore.toFixed(2)})`
                : `fused ${score.toFixed(2)} · bm25 ${c.bm25Score.toFixed(2)} · dense ${c.denseScore.toFixed(2)}`}
              {rerank ? ` · rerank ${c.rerankScore.toFixed(2)}` : ''}
            </span>
            <span className="mono tiny" data-tone={c.relevant ? 'ok' : 'bad'}>
              {c.relevant ? 'relevant' : 'noise'}
            </span>
          </li>
        ))}
      </ol>
      <Readouts>
        <Readout label={`Precision@${Math.min(topK, q.candidates.length)}`} value={`${r.precision.toFixed(0)}%`} tone={r.precision >= 66 ? 'ok' : 'warn'} />
        <Readout label={`Recall@${Math.min(topK, q.candidates.length)}`} value={`${r.recall.toFixed(0)}%`} />
        <Readout label="Top-1" value={r.top1Relevant ? 'relevant' : 'noise'} tone={r.top1Relevant ? 'ok' : 'bad'} />
      </Readouts>
      <Summary tone={r.top1Relevant ? 'ok' : 'bad'}>
        {useRrf ? `RRF (k=${RRF_K}), ` : ''}
        {mixLabel}, top-{topK}
        {rerank ? ' + reranker' : ''}: precision {r.precision.toFixed(0)}%, recall {r.recall.toFixed(0)}%, top result is {r.top1Relevant ? 'relevant' : 'noise'}.
      </Summary>
    </>
  );
}
