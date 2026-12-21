/**
 * Reusable 50-query Golden IR Eval benchmark for BuilderLexicon search (server/MCP vs. client Cmd+K).
 * Covers 15 exact acronyms, 15 1–2 edit typos, and 20 natural symptom / vague agent prompts.
 *
 * Run: node scripts/run-ts.mjs scripts/eval-search.ts
 */
import { performance } from 'node:perf_hooks';
import { gzipSync } from 'node:zlib';
import { searchTerms } from '../src/lib/lexicon';
import { clientSearch } from '../src/app/search';
import { PACKED_SEARCH_INDEX } from '../src/generated/searchIndex';
import { TERMS } from '../src/data/terms';

export type EvalBucket = 'acronym' | 'typo' | 'symptom';

export interface GoldenQuery {
  query: string;
  bucket: EvalBucket;
  /** Acceptable canonical slugs (any hit in this set counts as relevant for MRR@5). */
  expected: readonly string[];
}

export const GOLDEN_QUERIES: readonly GoldenQuery[] = [
  // ── 15 Exact Acronyms ──
  { query: 'MER', bucket: 'acronym', expected: ['mer-marketing-efficiency-ratio'] },
  { query: 'CLV', bucket: 'acronym', expected: ['gross-margin-adjusted-clv', 'dcf-discounted-clv-wacc', 'bg-nbd-buy-til-you-die', 'ltv-to-cac-ratio-payback'] },
  { query: 'SCD2', bucket: 'acronym', expected: ['scd-type-2'] },
  { query: 'ROAS', bucket: 'acronym', expected: ['marginal-roas-vs-blended-roas', 'new-to-brand-vs-repeat-roas'] },
  { query: 'MDE', bucket: 'acronym', expected: ['statistical-power-mde'] },
  { query: 'DAG', bucket: 'acronym', expected: ['orchestration-dag-scheduling', 'dbt-dag-ref-lineage', 'dag-idempotent-logical-date'] },
  { query: 'RAG', bucket: 'acronym', expected: ['rag-chunking-hybrid-search', 'fine-tuning-vs-rag-vs-prompting'] },
  { query: 'CDC', bucket: 'acronym', expected: ['change-data-capture', 'cdc-log-vs-query-polling'] },
  { query: 'CUSUM', bucket: 'acronym', expected: ['changepoint-detection'] },
  { query: 'HLL', bucket: 'acronym', expected: ['hyperloglog-distinct-sketch'] },
  { query: 'CUPED', bucket: 'acronym', expected: ['cuped-variance-reduction'] },
  { query: 'SRM', bucket: 'acronym', expected: ['sample-ratio-mismatch-srm'] },
  { query: 'RRF', bucket: 'acronym', expected: ['reciprocal-rank-fusion-rrf'] },
  { query: 'RFM', bucket: 'acronym', expected: ['rfm-segmentation'] },
  { query: 'HITL', bucket: 'acronym', expected: ['human-in-the-loop-approval'] },

  // ── 15 Typos (1–2 edits) ──
  { query: 'fanuot', bucket: 'typo', expected: ['fanout-join'] },
  { query: 'chrun', bucket: 'typo', expected: ['cohort-retention', 'churn-propensity-vs-uplift', 'logo-vs-net-dollar-retention'] },
  { query: 'idempontent', bucket: 'typo', expected: ['idempotency', 'dag-idempotent-logical-date', 'idempotent-snapshot-capture'] },
  { query: 'chasn trap', bucket: 'typo', expected: ['chasm-trap'] },
  { query: 'lookhaead', bucket: 'typo', expected: ['data-leakage', 'temporal-entity-split-hygiene'] },
  { query: 'backfil', bucket: 'typo', expected: ['backfill'] },
  { query: 'watermraking', bucket: 'typo', expected: ['watermarking'] },
  { query: 'seasonaltiy', bucket: 'typo', expected: ['naive-seasonal-naive-baseline', 'stl-vs-mstl-multi-seasonality', 'fourier-terms-multi-seasonality'] },
  { query: 'surivorship bias', bucket: 'typo', expected: ['survivorship-bias'] },
  { query: 'simpsons parodox', bucket: 'typo', expected: ['simpsons-paradox'] },
  { query: 'calibraton curve', bucket: 'typo', expected: ['calibration-curve'] },
  { query: 'hallucniation', bucket: 'typo', expected: ['hallucination-faithfulness-vs-factuality'] },
  { query: 'cohorrt retention', bucket: 'typo', expected: ['cohort-retention'] },
  { query: 'semantci layer', bucket: 'typo', expected: ['semantic-layer'] },
  { query: 'data contrcat', bucket: 'typo', expected: ['data-contract'] },

  // ── 20 Natural Symptom Phrases & Vague Agent Prompts ──
  { query: 'numbers doubled after join', bucket: 'symptom', expected: ['fanout-join', 'chasm-trap', 'table-grain'] },
  { query: 'dashboard metric disagrees with finance', bucket: 'symptom', expected: ['metric-registry', 'semantic-layer', 'metric-drift-bi-sprawl'] },
  { query: 'agent keeps calling wrong tool', bucket: 'symptom', expected: ['tool-calling-schema', 'tool-use-ergonomics-aci', 'structured-outputs-constrained'] },
  { query: 'forecast looks great on train fails in prod', bucket: 'symptom', expected: ['walk-forward-validation', 'data-leakage', 'training-serving-skew', 'concept-drift'] },
  { query: 'events arrive three days late', bucket: 'symptom', expected: ['late-arriving-data', 'incremental-lookback-window', 'watermarking'] },
  { query: 'stopped ab test early once p value looked good', bucket: 'symptom', expected: ['peeking-problem-p-hacking', 'sequential-testing-always-valid'] },
  { query: 'sql query hallucinates nonexistent column', bucket: 'symptom', expected: ['schema-linking-text-to-sql', 'semantic-layer', 'golden-queries'] },
  { query: 'pipeline rerun created duplicate rows', bucket: 'symptom', expected: ['idempotency', 'qualify-deduplication', 'table-grain'] },
  { query: 'model accuracy degraded after launch', bucket: 'symptom', expected: ['concept-drift', 'training-serving-skew', 'data-leakage'] },
  { query: 'deleted rows still showing in warehouse', bucket: 'symptom', expected: ['change-data-capture', 'change-feed-tombstone-handling', 'cdc-log-vs-query-polling'] },
  { query: 'overall conversion dropped even though every segment improved', bucket: 'symptom', expected: ['simpsons-paradox', 'yule-simpson-aggregation-check'] },
  { query: 'warehouse bill spiked from full table scans', bucket: 'symptom', expected: ['partition-pruning', 'clustering-z-ordering', 'query-cost-attribution'] },
  { query: 'upstream column rename broke our pipeline', bucket: 'symptom', expected: ['data-contract', 'breaking-vs-non-breaking-change', 'schema-evolution-compatibility'] },
  { query: 'agent stuck repeating the same tool call', bucket: 'symptom', expected: ['agent-loop-budget', 'verification-loops'] },
  { query: 'long chat makes the llm forget earlier instructions', bucket: 'symptom', expected: ['context-rot', 'context-engineering-pillars', 'context-offloading-isolation'] },
  { query: 'vector search misses exact product ids', bucket: 'symptom', expected: ['rag-chunking-hybrid-search', 'reciprocal-rank-fusion-rrf'] },
  { query: 'how to tell if our llm prompts are getting better', bucket: 'symptom', expected: ['eval-harness', 'llm-as-a-judge', 'golden-dataset-eval-curation'] },
  { query: 'only analyzing active users ignoring people who canceled', bucket: 'symptom', expected: ['survivorship-bias', 'selection-bias-truncation'] },
  { query: 'which marketing channel actually drives incremental revenue', bucket: 'symptom', expected: ['incrementality-geo-lift', 'marketing-mix-modeling-mmm', 'marginal-roas-vs-blended-roas'] },
  { query: 'old reports changed after customer moved region', bucket: 'symptom', expected: ['scd-type-2', 'bi-temporal-modeling', 'asof-join'] },
];

export interface EvalSummary {
  total: number;
  mrrServer: number;
  mrrClient: number;
  zeroResultRateServer: number;
  zeroResultRateClient: number;
  top3Parity: number;
  parityCount: number;
  merRankServer: number;
  merRankClient: number;
  p50Ms: number;
  p95Ms: number;
  indexRawKiB: number;
  indexGzKiB: number;
}

export function runGoldenEval(rounds = 5): EvalSummary {
  const slugSet = new Set(TERMS.map((t) => t.slug));
  for (const g of GOLDEN_QUERIES) {
    for (const s of g.expected) {
      if (!slugSet.has(s)) throw new Error(`Golden query "${g.query}" references unknown slug "${s}"`);
    }
  }

  let mrrServer = 0;
  let mrrClient = 0;
  let zeroServer = 0;
  let zeroClient = 0;
  let parityCount = 0;

  for (const g of GOLDEN_QUERIES) {
    const sHits = searchTerms(g.query, { limit: 5 }).map((h) => h.term.slug);
    const cHits = clientSearch(g.query).slice(0, 5).map((h) => h.s);

    if (sHits.length === 0) zeroServer++;
    if (cHits.length === 0) zeroClient++;

    const sRank = sHits.findIndex((s) => g.expected.includes(s));
    const cRank = cHits.findIndex((s) => g.expected.includes(s));
    mrrServer += sRank >= 0 ? 1 / (sRank + 1) : 0;
    mrrClient += cRank >= 0 ? 1 / (cRank + 1) : 0;

    const sTop3 = sHits.slice(0, 3);
    const cTop3 = cHits.slice(0, 3);
    if (sTop3.length > 0 && cTop3.length > 0 && cTop3.includes(sTop3[0]) && sTop3.includes(cTop3[0])) {
      parityCount++;
    }
  }

  // Warmup + latency measurement
  for (const g of GOLDEN_QUERIES) searchTerms(g.query, { limit: 10 });
  const times: number[] = [];
  for (let r = 0; r < rounds; r++) {
    for (const g of GOLDEN_QUERIES) {
      const t0 = performance.now();
      searchTerms(g.query, { limit: 10 });
      times.push(performance.now() - t0);
    }
  }
  times.sort((a, b) => a - b);
  const p50Ms = times[Math.floor(times.length * 0.5)] ?? 0;
  const p95Ms = times[Math.floor(times.length * 0.95)] ?? 0;

  const merServer = searchTerms('MER', { limit: 5 }).map((h) => h.term.slug);
  const merClient = clientSearch('MER').slice(0, 5).map((h) => h.s);

  const json = JSON.stringify(PACKED_SEARCH_INDEX);
  const indexRawKiB = json.length / 1024;
  const indexGzKiB = gzipSync(json, { level: 9 }).length / 1024;

  const n = GOLDEN_QUERIES.length;
  return {
    total: n,
    mrrServer: mrrServer / n,
    mrrClient: mrrClient / n,
    zeroResultRateServer: zeroServer / n,
    zeroResultRateClient: zeroClient / n,
    top3Parity: parityCount / n,
    parityCount,
    merRankServer: merServer.indexOf('mer-marketing-efficiency-ratio') + 1,
    merRankClient: merClient.indexOf('mer-marketing-efficiency-ratio') + 1,
    p50Ms,
    p95Ms,
    indexRawKiB,
    indexGzKiB,
  };
}

// CLI entry when executed directly via scripts/run-ts.mjs
if (process.argv.some((a) => a.includes('eval-search'))) {
  const s = runGoldenEval(5);
  console.log(`=== BuilderLexicon 50-Query Golden IR Eval (${s.total} queries) ===`);
  console.log(`MRR@5 (server/MCP):        ${s.mrrServer.toFixed(4)} (target >= 0.90)`);
  console.log(`MRR@5 (client Cmd+K):      ${s.mrrClient.toFixed(4)} (target >= 0.90)`);
  console.log(`Zero-result rate (server): ${(s.zeroResultRateServer * 100).toFixed(1)}% (target 0%)`);
  console.log(`Zero-result rate (client): ${(s.zeroResultRateClient * 100).toFixed(1)}% (target 0%)`);
  console.log(`Client-vs-MCP top-3 parity:${(s.top3Parity * 100).toFixed(1)}% (${s.parityCount}/${s.total}, target >= 95%)`);
  console.log(`"MER" rank (server/client): #${s.merRankServer} / #${s.merRankClient} (target #1 / #1)`);
  console.log(`Warm search_terms latency: p50=${s.p50Ms.toFixed(3)} ms, p95=${s.p95Ms.toFixed(3)} ms (target p95 < 2 ms)`);
  console.log(`/api/search-index.json:    ${s.indexRawKiB.toFixed(1)} KiB raw, ${s.indexGzKiB.toFixed(1)} KiB gzip (budget < 120 KiB)`);
}
