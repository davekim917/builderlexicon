import { reframeRequest, sharpenSpec } from '../src/lib/lexicon';
import { TERMS } from '../src/data/terms';

type ReframeBucket = 'vague' | 'symptom' | 'acronym' | 'named';

interface ReframeEvalCase {
  query: string;
  bucket: ReframeBucket;
  /** At least one of these canonical slugs must appear in recommendedTerms. */
  expected: readonly string[];
  /** Slugs that must NOT be falsely recommended on this query. */
  forbidden?: readonly string[];
}

const REFRAME_BENCHMARK: readonly ReframeEvalCase[] = [
  // ── 8 Vague Modern Prompts ──
  {
    query: 'make our warehouse AI-ready',
    bucket: 'vague',
    expected: ['semantic-layer', 'metric-registry', 'ai-data-access-governance', 'golden-queries'],
  },
  {
    query: 'our text-to-sql is wrong on revenue numbers',
    bucket: 'vague',
    expected: ['schema-linking-text-to-sql', 'semantic-layer', 'golden-queries'],
  },
  {
    query: "build a multi-agent workflow that won't hallucinate or loop forever",
    bucket: 'vague',
    expected: ['agent-loop-budget', 'hallucination-faithfulness-vs-factuality', 'deterministic-guardrails'],
  },
  {
    query: 'our RAG chatbot misses exact product IDs and returns wrong chunks',
    bucket: 'vague',
    expected: ['rag-chunking-hybrid-search', 'reciprocal-rank-fusion-rrf', 'cross-encoder-reranking'],
  },
  {
    query: 'finance and growth dashboards show conflicting metrics for ARR',
    bucket: 'vague',
    expected: ['metric-registry', 'semantic-layer', 'metric-drift-bi-sprawl'],
  },
  {
    query: 'our A/B test hit p < 0.05 early after checking every morning',
    bucket: 'vague',
    expected: ['peeking-problem-p-hacking', 'sample-ratio-mismatch-srm', 'statistical-power-mde'],
  },
  {
    query: 'build a churn dashboard and forecast revenue for next quarter',
    bucket: 'vague',
    expected: ['cohort-retention', 'logo-vs-net-dollar-retention', 'prediction-interval', 'walk-forward-validation'],
  },
  {
    query: 'where should we spend ad budget across channels for marketing ROI',
    bucket: 'vague',
    expected: ['adstock-diminishing-returns', 'marketing-mix-modeling-mmm', 'incrementality-geo-lift'],
  },

  // ── 8 Symptom Queries ──
  {
    query: 'numbers doubled after join on order_items',
    bucket: 'symptom',
    expected: ['fanout-join', 'table-grain', 'chasm-trap'],
  },
  {
    query: 'nightly pipeline rerun created duplicate rows',
    bucket: 'symptom',
    expected: ['idempotency', 'qualify-deduplication'],
  },
  {
    query: 'mobile events arrive late to the warehouse',
    bucket: 'symptom',
    expected: ['late-arriving-data', 'mobile-background-batch-events'],
    forbidden: ['local-average-treatment-effect'],
  },
  {
    query: 'deleted rows still showing in warehouse after sync',
    bucket: 'symptom',
    expected: ['change-data-capture', 'cdc-log-vs-query-polling'],
  },
  {
    query: 'warehouse bill too high from full table scan queries',
    bucket: 'symptom',
    expected: ['partition-pruning', 'clustering-z-ordering'],
  },
  {
    query: 'long conversation gets worse and agent forgets instructions',
    bucket: 'symptom',
    expected: ['context-rot', 'context-offloading-isolation'],
  },
  {
    query: 'model accuracy dropped after launch even with great backtest',
    bucket: 'symptom',
    expected: ['concept-drift', 'data-leakage', 'training-serving-skew'],
  },
  {
    query: 'only looking at active customers and excluding churned accounts',
    bucket: 'symptom',
    expected: ['survivorship-bias', 'selection-bias-truncation'],
  },

  // ── 6 Exact Acronyms (+ negative collision guards below) ──
  {
    query: 'how should we track MER and incremental-roas across paid channels',
    bucket: 'acronym',
    expected: ['marginal-roas-vs-blended-roas', 'mer-marketing-efficiency-ratio'],
  },
  {
    query: 'replicate postgres with CDC and track dimension history using SCD2',
    bucket: 'acronym',
    expected: ['change-data-capture', 'scd-type-2'],
  },
  {
    query: 'check SRM and apply CUPED to lower experiment MDE',
    bucket: 'acronym',
    expected: ['sample-ratio-mismatch-srm', 'cuped-variance-reduction', 'statistical-power-mde'],
  },
  {
    query: 'combine BM25 and dense vectors with RRF in our RAG pipeline',
    bucket: 'acronym',
    expected: ['rag-chunking-hybrid-search', 'reciprocal-rank-fusion-rrf'],
  },
  {
    query: 'estimate causal lift using DiD and LATE on rollout markets',
    bucket: 'acronym',
    expected: ['difference-in-differences', 'local-average-treatment-effect'],
  },
  {
    query: 'monitor weekly STR and WOS across seasonal retail SKUs',
    bucket: 'acronym',
    expected: ['sell-through-rate-weeks-supply'],
  },

  // ── 6 Named Concepts & Paraphrases (including hyphenation variants) ──
  {
    query: 'validate our demand forecast with walk forward splits',
    bucket: 'named',
    expected: ['walk-forward-validation'],
  },
  {
    query: 'enforce table-grain uniqueness on every fact table',
    bucket: 'named',
    expected: ['table-grain'],
  },
  {
    query: 'prepare ai ready data for analyst agents',
    bucket: 'named',
    expected: ['semantic-layer', 'metric-registry', 'ai-data-access-governance'],
  },
  {
    query: 'why is text to sql wrong on net revenue',
    bucket: 'named',
    expected: ['schema-linking-text-to-sql', 'semantic-layer', 'golden-queries'],
  },
  {
    query: 'stop breaking changes with a data contract in CI',
    bucket: 'named',
    expected: ['data-contract', 'breaking-vs-non-breaking-change'],
  },
  {
    query: 'why did our pipeline fail yesterday when parsing args as a string',
    bucket: 'named',
    expected: ['freshness-sla', 'backfill', 'idempotency'],
    forbidden: ['difference-in-differences', 'sell-through-rate-weeks-supply'],
  },
];

interface SharpenEvalCase {
  name: string;
  spec: string;
  mustBeMissing?: readonly string[];
  mustBeCovered?: readonly string[];
  mustNotCover?: readonly string[];
  mustFlagAntiPattern?: readonly string[];
  mustNotFlagAntiPattern?: readonly string[];
}

const SHARPEN_BENCHMARK: readonly SharpenEvalCase[] = [
  {
    name: 'incremental pipeline with "no lookback yet"',
    spec: 'We run an incremental pipeline loading orders with high-water mark and no lookback yet.',
    mustBeCovered: ['incremental-materialization'],
    mustBeMissing: ['late-arriving-data', 'idempotency'],
    mustNotCover: ['late-arriving-data'],
  },
  {
    name: 'forecast using random k-fold instead of walk-forward validation',
    spec: 'We train a time-series demand forecast model using random k-fold instead of walk-forward validation.',
    mustBeMissing: ['walk-forward-validation', 'prediction-interval'],
    mustNotCover: ['walk-forward-validation'],
    mustFlagAntiPattern: ['walk-forward-validation'],
  },
  {
    name: 'forecast using walk-forward validation rather than k-fold',
    spec: 'We train a time-series demand forecast model using walk-forward validation rather than random k-fold, outputting P10/P50/P90 quantiles.',
    mustBeCovered: ['walk-forward-validation', 'prediction-interval'],
    mustNotFlagAntiPattern: ['walk-forward-validation'],
  },
  {
    name: 'A/B test with 50/50 random split does not trigger time-series walk-forward anti-pattern',
    spec: 'A/B experiment spec: randomly split users 50/50 into control and treatment variants and measure checkout conversion rate.',
    mustNotFlagAntiPattern: ['walk-forward-validation'],
  },
  {
    name: 'agent tool with args: string and while(not done) flags both anti-patterns without STR collision',
    spec: 'Agent tool run_query(args: string) runs while(not done) to answer user questions.',
    mustFlagAntiPattern: ['agent-loop-budget', 'tool-calling-schema'],
    mustNotCover: ['sell-through-rate-weeks-supply'],
  },
  {
    name: 'SQL spec avoiding SELECT DISTINCT suppresses fanout anti-pattern',
    spec: 'Daily revenue model joining orders to order_items. Grain: one row per order_id. We do not use SELECT DISTINCT and we pre-aggregate order_items before joining.',
    mustBeCovered: ['table-grain', 'fanout-join'],
    mustNotFlagAntiPattern: ['fanout-join'],
  },
  {
    name: 'prose with lowercase did/late/string/refresh avoids 4 false-positive coverages',
    spec: 'Our nightly ETL pipeline did a full refresh because mobile events arrived late as a raw string.',
    mustNotCover: ['difference-in-differences', 'local-average-treatment-effect', 'sell-through-rate-weeks-supply', 'freshness-sla'],
    mustBeMissing: ['freshness-sla', 'idempotency'],
  },
  {
    name: 'negated ledger anti-pattern does not false-flag while mutable balance with no history does',
    spec: 'We do not store money as float.',
    mustNotFlagAntiPattern: ['double-entry-ledger-immutability'],
  },
  {
    name: 'mutable balance column with no entry history flags ledger anti-pattern across clause split',
    spec: 'User wallets use a mutable balance column with no entry history.',
    mustFlagAntiPattern: ['double-entry-ledger-immutability'],
  },
  {
    name: 'AI auto-send with human-in-the-loop approval step is covered without false anti-pattern',
    spec: 'Our AI assistant can automatically send customer replies after a human-in-the-loop approval step.',
    mustBeCovered: ['human-in-the-loop-ux-handoff'],
    mustNotFlagAntiPattern: ['human-in-the-loop-ux-handoff'],
  },
  {
    name: 'non-Kubernetes Python pdb, non-AI unit-test pass rate, and golf blind putting stay clean',
    spec: 'Use Python pdb for local debugging. We launch when the unit-test pass rate reaches 95%. Practice blind putting on the green.',
    mustNotFlagAntiPattern: ['pod-disruption-budget-autoscaling', 'object-storage-eventual-consistency-etags'],
  },
];

describe('labeled reframe_request multi-mix benchmark', () => {
  it('validates all expected/forbidden slugs exist in the live catalog and covers all 4 query buckets', () => {
    const slugSet = new Set(TERMS.map((t) => t.slug));
    for (const c of REFRAME_BENCHMARK) {
      for (const s of [...c.expected, ...(c.forbidden ?? [])]) {
        expect(slugSet.has(s), `unknown slug "${s}" in "${c.query}"`).toBe(true);
      }
    }
    expect(REFRAME_BENCHMARK.filter((c) => c.bucket === 'vague').length).toBeGreaterThanOrEqual(6);
    expect(REFRAME_BENCHMARK.filter((c) => c.bucket === 'symptom').length).toBeGreaterThanOrEqual(6);
    expect(REFRAME_BENCHMARK.filter((c) => c.bucket === 'acronym').length).toBeGreaterThanOrEqual(5);
    expect(REFRAME_BENCHMARK.filter((c) => c.bucket === 'named').length).toBeGreaterThanOrEqual(5);
  });

  it('achieves >= 95% Hit@6, >= 0.80 MRR@6, 0% zero-result, and 0 forbidden false positives', () => {
    let hits = 0;
    let mrr = 0;
    let zeroResults = 0;
    const failures: string[] = [];

    for (const c of REFRAME_BENCHMARK) {
      const res = reframeRequest(c.query, { maxTerms: 6 });
      const got = res.recommendedTerms.map((t) => t.slug);
      if (got.length === 0) zeroResults++;

      const firstRank = got.findIndex((s) => c.expected.includes(s));
      if (firstRank >= 0) {
        hits++;
        mrr += 1 / (firstRank + 1);
      } else {
        failures.push(`MISS [${c.bucket}] "${c.query}" → got [${got.join(', ')}]`);
      }

      for (const bad of c.forbidden ?? []) {
        if (got.includes(bad)) {
          failures.push(`FP [${c.bucket}] "${c.query}" falsely returned "${bad}"`);
        }
      }
    }

    const hitRate = hits / REFRAME_BENCHMARK.length;
    const mrrAt6 = mrr / REFRAME_BENCHMARK.length;
    expect(failures, failures.join('\n')).toEqual([]);
    expect(zeroResults).toBe(0);
    expect(hitRate).toBeGreaterThanOrEqual(0.95);
    expect(mrrAt6).toBeGreaterThanOrEqual(0.8);
  });

  it('maintains hyphen-vs-space parity for compound synonym and phrase queries', () => {
    const pairs: ReadonlyArray<[string, string, string]> = [
      ['make our warehouse AI-ready', 'make our warehouse ai ready', 'metric-registry'],
      ['text-to-sql is wrong on revenue', 'text to sql is wrong on revenue', 'schema-linking-text-to-sql'],
      ['walk-forward validation for demand forecast', 'walk forward validation for demand forecast', 'walk-forward-validation'],
    ];
    for (const [hyphenated, spaced, requiredSlug] of pairs) {
      const hSlugs = reframeRequest(hyphenated, { maxTerms: 6 }).recommendedTerms.map((t) => t.slug);
      const sSlugs = reframeRequest(spaced, { maxTerms: 6 }).recommendedTerms.map((t) => t.slug);
      expect(hSlugs, `hyphenated "${hyphenated}"`).toContain(requiredSlug);
      expect(sSlugs, `spaced "${spaced}"`).toContain(requiredSlug);
    }
  });
});

describe('labeled sharpen_spec regression & scenario benchmark', () => {
  it.each(SHARPEN_BENCHMARK)('$name', (c) => {
    const res = sharpenSpec(c.spec, { maxFindings: 12 });
    const missing = res.missingCriticalTerms.map((m) => m.slug);
    const covered = res.coveredTerms.map((t) => t.slug);
    const anti = res.antiPatternFindings.map((a) => a.slug);

    for (const s of c.mustBeMissing ?? []) expect(missing, `expected missing ${s}`).toContain(s);
    for (const s of c.mustBeCovered ?? []) expect(covered, `expected covered ${s}`).toContain(s);
    for (const s of c.mustNotCover ?? []) expect(covered, `expected NOT covered ${s}`).not.toContain(s);
    for (const s of c.mustFlagAntiPattern ?? []) expect(anti, `expected anti-pattern ${s}`).toContain(s);
    for (const s of c.mustNotFlagAntiPattern ?? []) expect(anti, `expected NO anti-pattern ${s}`).not.toContain(s);
  });

  it('keeps negated clauses, off-domain LoAF controls, and scoped audit rules free of false positives', () => {
    const paginated = reframeRequest(
      'Implement cursor pagination for directory records. There is no search box where older slower API responses overwrite newer results.',
    );
    expect(paginated.recommendedTerms[0]?.slug).toBe('keyset-cursor-pagination');
    expect(paginated.recommendedTerms.map((t) => t.slug)).not.toContain('request-race-abort-controller');

    const paginatedSearchBox = reframeRequest(
      'Implement cursor pagination for directory records. There is no search-as-you-type box.',
    );
    expect(paginatedSearchBox.recommendedTerms[0]?.slug).toBe('keyset-cursor-pagination');
    expect(paginatedSearchBox.recommendedTerms.map((t) => t.slug)).not.toContain('request-race-abort-controller');

    expect(reframeRequest('Recommend a book for learning to type. I want to practice typing quickly').recommendedTerms).toEqual([]);
    expect(reframeRequest('Open the recipe in your browser and bake a sourdough loaf').recommendedTerms).toEqual([]);
    expect(reframeRequest('Bake a sourdough loaf that will yield two sandwiches').recommendedTerms).toEqual([]);
    expect(
      reframeRequest('Bake a loaf during the long afternoon while the main tasks take longer than expected').recommendedTerms,
    ).toEqual([]);
    expect(reframeRequest('Investigate LoAF spikes hurting browser INP').recommendedTerms.map((t) => t.slug)).toContain(
      'main-thread-long-tasks-yielding',
    );

    const offDomainAudit = sharpenSpec(
      'Use Python pdb to debug the Python test runner in our local cluster. Teacher-training launch is gated on a 95% eval pass rate. Practice blind putting on the green. We do not store money as float.',
    );
    expect(offDomainAudit.missingCriticalTerms).toEqual([]);
    expect(offDomainAudit.antiPatternFindings).toEqual([]);

    const approvedAi = sharpenSpec(
      'Our AI assistant automatically sends customer replies after a human-in-the-loop approval step.',
    );
    expect(approvedAi.antiPatternFindings).toEqual([]);

    const splitSentenceAi = sharpenSpec(
      'Our AI assistant automatically sends customer replies. Refunds require a human-in-the-loop approval step.',
    );
    expect(splitSentenceAi.antiPatternFindings.map((a) => a.slug)).toEqual(['human-in-the-loop-ux-handoff']);

    for (const suffix of [
      'without human approval.',
      'without an approval step.',
      'without a review queue.',
      'without a human-in-the-loop approval step.',
      'and we do not require a review queue.',
      'and we avoid using a review queue.',
    ]) {
      const unapprovedAi = sharpenSpec(`Our AI assistant automatically sends customer replies ${suffix}`);
      expect(unapprovedAi.antiPatternFindings.map((a) => a.slug), suffix).toEqual(['human-in-the-loop-ux-handoff']);
    }

    // Wave 2A audit precision checks
    const deferredAsset = sharpenSpec('We train a demand forecast model. We deferred asset validation and walk-forward validation to v2.');
    expect(deferredAsset.missingCriticalTerms.map((m) => m.slug)).toContain('walk-forward-validation');

    const deferredComp = sharpenSpec('We train a demand forecast model. We deferred component validation and walk-forward validation to v2.');
    expect(deferredComp.missingCriticalTerms.map((m) => m.slug)).toContain('walk-forward-validation');

    const taxDeferred = sharpenSpec('Asset location plan: place bonds in tax-deferred accounts, equities in taxable brokerage, and check the 61-day wash-sale window across IRA and household accounts with distinct-index swap ETFs.');
    expect(taxDeferred.missingCriticalTerms).toEqual([]);

    const falseNonRoot = sharpenSpec('Production Kubernetes container SecurityContext sets runAsNonRoot: false and readOnlyRootFilesystem: true.');
    expect(falseNonRoot.missingCriticalTerms.map((m) => m.slug)).toContain('container-least-privilege-non-root');
    expect(falseNonRoot.antiPatternFindings.map((a) => a.slug)).toContain('container-least-privilege-non-root');

    const dynamicOrderBy = sharpenSpec('The SQL query uses user filters and dynamic ORDER BY from user input. Use prepared statements.');
    expect(dynamicOrderBy.missingCriticalTerms.map((m) => m.slug)).toContain('parameterized-queries-sql-injection');

    const crossTenantTestOnly = sharpenSpec('GET /invoices/{id} fetches the invoice by UUID. Add cross-tenant negative tests.');
    expect(crossTenantTestOnly.missingCriticalTerms.map((m) => m.slug)).toContain('idor-bola-object-level-authz');

    const semicolonSql = sharpenSpec('Fixed internal SQL statement for nightly billing; user documentation is published separately.');
    expect(semicolonSql.missingCriticalTerms).toEqual([]);

    const goalAvoidCutover = sharpenSpec('The goal is to avoid a big-bang cutover.');
    expect(goalAvoidCutover.antiPatternFindings).toEqual([]);

    const washSaleStandalone = sharpenSpec('Sit in cash for 31 days to avoid a wash sale.');
    expect(washSaleStandalone.antiPatternFindings.map((a) => a.slug)).toEqual(['tax-loss-harvesting-wash-sale-rule']);

    const washSaleNegated = sharpenSpec('Tax-loss harvesting plan: do not sit in cash for 31 days to avoid a wash sale; swap immediately into a distinct-index ETF across the 61-day window.');
    expect(washSaleNegated.antiPatternFindings).toEqual([]);

    const prettierWithMcp = sharpenSpec('We deploy third-party MCP servers pinned by SHA-256 digest in a non-root sandbox. Run npx -y prettier@latest in CI to format markdown.');
    expect(prettierWithMcp.antiPatternFindings).toEqual([]);
  });
});
