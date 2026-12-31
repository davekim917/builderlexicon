import { GOLDEN_QUERIES, runGoldenEval } from '../scripts/eval-search';
import { searchTerms } from '../src/lib/lexicon';
import { clientSearch } from '../src/app/search';
import { damerauLevenshtein } from '../src/lib/search/text';

describe('50-query golden IR eval (Track 2)', () => {
  it('covers 50 queries across exact acronyms, 1–2 edit typos, and natural symptom phrases', () => {
    expect(GOLDEN_QUERIES).toHaveLength(50);
    expect(GOLDEN_QUERIES.filter((q) => q.bucket === 'acronym')).toHaveLength(15);
    expect(GOLDEN_QUERIES.filter((q) => q.bucket === 'typo')).toHaveLength(15);
    expect(GOLDEN_QUERIES.filter((q) => q.bucket === 'symptom')).toHaveLength(20);
  });

  it('meets all Track 2 IR targets (MRR@5 >= 0.90, MER #1, 0% zero-result, >= 95% parity, warm p95 < 2ms)', () => {
    const summary = runGoldenEval(5);
    expect(summary.mrrServer).toBeGreaterThanOrEqual(0.9);
    expect(summary.mrrClient).toBeGreaterThanOrEqual(0.9);
    expect(summary.zeroResultRateServer).toBe(0);
    expect(summary.zeroResultRateClient).toBe(0);
    expect(summary.top3Parity).toBeGreaterThanOrEqual(0.95);
    expect(summary.merRankServer).toBe(1);
    expect(summary.merRankClient).toBe(1);
    expect(summary.p95Ms).toBeLessThan(2);
    expect(summary.indexGzKiB).toBeLessThan(185); // matches ci-guards BUDGET.indexGz for 25 domains
  });

  it('ranks exact acronyms ahead of prefix matches on both server and client', () => {
    for (const [query, expectedTop] of [
      ['MER', 'mer-marketing-efficiency-ratio'],
      ['SCD2', 'scd-type-2'],
      ['MDE', 'statistical-power-mde'],
      ['RAG', 'retrieval-augmented-generation'],
      ['CDC', 'change-data-capture'],
      ['RRF', 'reciprocal-rank-fusion-rrf'],
      ['RFM', 'rfm-segmentation'],
      ['HLL', 'hyperloglog-distinct-sketch'],
      ['HITL', 'human-in-the-loop-approval'],
    ] as const) {
      expect(searchTerms(query, { limit: 1 })[0]?.term.slug, `server ${query}`).toBe(expectedTop);
      expect(clientSearch(query)[0]?.s, `client ${query}`).toBe(expectedTop);
    }
  });

  it('recovers 1–2 edit typos via Damerau-Levenshtein fallback', () => {
    expect(damerauLevenshtein('fanuot', 'fanout')).toBe(1);
    // Repeated single word must not trigger multi-word title coverage boost.
    expect(searchTerms('context context', { limit: 1 })[0]?.term.slug).toBe(searchTerms('context', { limit: 1 })[0]?.term.slug);
    expect(damerauLevenshtein('chrun', 'churn')).toBe(1);
    expect(damerauLevenshtein('idempontent', 'idempotent')).toBe(1);
    expect(searchTerms('fanuot', { limit: 1 })[0]?.term.slug).toBe('fanout-join');
    expect(clientSearch('fanuot')[0]?.s).toBe('fanout-join');
    expect(searchTerms('chrun', { limit: 3 }).length).toBeGreaterThan(0);
    expect(searchTerms('idempontent', { limit: 5 }).map((h) => h.term.slug)).toContain('idempotency');
  });
});
