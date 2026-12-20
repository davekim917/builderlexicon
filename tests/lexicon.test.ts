import { reframeRequest, sharpenSpec, searchTerms, buildPrompt, termsAsText, closestSlugs, definedTermSetJsonLd, buildSkillMd } from '../src/lib/lexicon';
import { TERMS } from '../src/data/terms';

const ORIGIN = 'https://preview.example.workers.dev';

describe('reframeRequest', () => {
  it('maps "build a churn dashboard and forecast revenue" to retention + forecasting terms deterministically', () => {
    const r = reframeRequest('build a churn dashboard and forecast revenue', { origin: ORIGIN });
    const got = r.recommendedTerms.map((t) => t.slug);
    expect(got).toHaveLength(6);
    expect(got).toEqual(expect.arrayContaining(['logo-vs-net-dollar-retention', 'cohort-retention', 'prediction-interval', 'walk-forward-validation']));
    // v2 contract: v1 domains split into 12 (churn → customer-segmentation-churn-clv, forecasting → forecasting-time-series).
    expect(r.detectedDomains).toEqual(expect.arrayContaining(['customer-segmentation-churn-clv', 'forecasting-time-series']));
    for (const t of r.recommendedTerms) {
      expect(t.antiPatternsToAvoid.length).toBeGreaterThan(0);
      expect(t.whyItMatters).toMatch(/^(Matched|Named alongside)/);
      expect(t.url).toBe(`${ORIGIN}/terms/${t.slug}`);
    }
    expect(r.reframedPromptScaffold).toContain('### Acceptance criteria');
    expect(r.reframedPromptScaffold).toContain('`walk-forward-validation`');
    expect(reframeRequest('build a churn dashboard and forecast revenue', { origin: ORIGIN })).toEqual(r);
  });

  it('respects maxTerms bounds and returns an explicit empty result when nothing matches', () => {
    expect(reframeRequest('make our warehouse AI-ready', { maxTerms: 3 }).recommendedTerms).toHaveLength(3);
    expect(reframeRequest('make our warehouse AI-ready', { maxTerms: 99 }).recommendedTerms.length).toBeLessThanOrEqual(12);
    const none = reframeRequest('bake a sourdough loaf');
    expect(none.recommendedTerms).toEqual([]);
    expect(none.reframedPromptScaffold).toMatch(/No BuilderLexicon term matched/);
  });

  it('recognises a literal slug in the request', () => {
    expect(reframeRequest('we need table-grain checks').recommendedTerms[0].slug).toBe('table-grain');
  });

  it('surfaces agent terms for an agent request', () => {
    const got = reframeRequest('build an autonomous AI agent with tools that can run SQL').recommendedTerms.map((t) => t.slug);
    expect(got).toEqual(expect.arrayContaining(['deterministic-guardrails', 'tool-calling-schema']));
  });
});

describe('sharpenSpec', () => {
  const missingSlugs = (draft: string) => sharpenSpec(draft).missingCriticalTerms.map((m) => m.slug);

  it('flags table-grain, fanout-join, idempotency and late-arriving-data on an incremental orders→order_items model', () => {
    const r = sharpenSpec('Build an incremental SQL model joining orders to order_items to report daily revenue.', { origin: ORIGIN });
    expect(r.missingCriticalTerms.map((m) => m.slug)).toEqual(expect.arrayContaining(['table-grain', 'fanout-join', 'idempotency', 'late-arriving-data']));
    expect(r.coveredTerms.map((c) => c.slug)).toContain('incremental-materialization');
    for (const m of r.missingCriticalTerms) {
      expect(m.riskIfOmitted.length).toBeGreaterThan(20);
      expect(m.constraintToAdd.length).toBeGreaterThan(20);
    }
    expect(r.sharpenedChecklist).toMatch(/- \[ \] \*\*Table Grain\*\*/);
  });

  it('moves terms to covered when the draft already handles them', () => {
    const r = sharpenSpec(
      'Incremental model joining orders to order_items. Grain: one row per order_id. Pre-aggregate order_items before the join. ' +
        'Idempotent delete+insert per partition with a 3-day lookback for late-arriving updates.',
    );
    const missing = r.missingCriticalTerms.map((m) => m.slug);
    for (const s of ['table-grain', 'fanout-join', 'idempotency', 'late-arriving-data']) {
      expect(missing).not.toContain(s);
      expect(r.coveredTerms.map((c) => c.slug)).toContain(s);
    }
  });

  it('flags walk-forward validation, prediction intervals and leakage for a forecast spec', () => {
    expect(missingSlugs('We will forecast next quarter revenue with XGBoost trained on two years of daily sales.')).toEqual(
      expect.arrayContaining(['walk-forward-validation', 'prediction-interval', 'data-leakage']),
    );
  });

  it('flags hybrid search, evals and guardrails for a RAG agent spec', () => {
    expect(missingSlugs('A RAG support agent that retrieves from our knowledge base with embeddings and calls tools to issue refunds.')).toEqual(
      expect.arrayContaining(['rag-chunking-hybrid-search', 'eval-harness', 'deterministic-guardrails', 'tool-calling-schema']),
    );
  });

  it('does not treat an explicitly deferred or negated requirement as covered', () => {
    expect(missingSlugs('Forecast demand weekly. Walk-forward validation, prediction intervals and data leakage checks are deferred.')).toEqual(
      expect.arrayContaining(['walk-forward-validation', 'prediction-interval', 'data-leakage']),
    );
    expect(missingSlugs('Incremental model with a 3-day lookback for late events. We will not make it idempotent yet.')).toContain('idempotency');
  });

  it('puts the focus domain first and reports when no concepts are detected', () => {
    const r = sharpenSpec('Incremental SQL model joining orders to order_items with a forecast of revenue next quarter.', { focusDomain: 'forecasting-time-series' });
    expect(r.missingCriticalTerms[0].domain).toBe('forecasting-time-series');
    expect(sharpenSpec('Please write a friendly welcome message for new hires.').sharpenedChecklist).toMatch(/No auditable data\/AI concepts/);
  });
});

describe('search + helpers', () => {
  it('finds terms by symptom, alias, prefix, and domain filter', () => {
    expect(searchTerms('double count')[0].term.slug).toBe('table-grain');
    // Batch 2 contract change: "chasm trap" is now its own term, so the exact name wins over the fanout-join symptom match.
    expect(searchTerms('chasm trap')[0].term.slug).toBe('chasm-trap');
    expect(searchTerms('fano')[0].term.slug).toBe('fanout-join');
    expect(searchTerms('lookahead')[0].term.slug).toBe('data-leakage');
    expect(searchTerms('churn', { domain: 'customer-segmentation-churn-clv' }).every((h) => h.term.domain === 'customer-segmentation-churn-clv')).toBe(true);
    expect(searchTerms('churn', { domain: 'customer-segmentation-churn-clv' }).length).toBeGreaterThan(0);
    expect(searchTerms('zzqxj')).toEqual([]);
    expect(searchTerms('東京')).toEqual([]); // non-empty but unsearchable ≠ "show everything"
    expect(searchTerms('   ')).toHaveLength(843); // Contract change (PR A): +product-management domain (18 terms, 2 voices)
  });

  it('matches whole words (prefix only for the word being typed), so "late events" skips later/prevent', () => {
    const slugs = searchTerms('late events').map((h) => h.term.slug);
    expect(slugs[0]).toBe('late-arriving-data');
    // "prevent" / "later" substrings used to pull these in.
    expect(slugs).not.toContain('llm-as-a-judge');
    expect(slugs).not.toContain('adstock-diminishing-returns');
  });

  it('suggests close slugs for typos', () => {
    expect(closestSlugs('fanout-joins')[0]).toBe('fanout-join');
    expect(closestSlugs('walk-forward')).toContain('walk-forward-validation');
  });

  it('formats Build/Spec and Review/Audit prompts per the spec template with the serving origin', () => {
    const build = buildPrompt(['table-grain', 'fanout-join'], 'build', ORIGIN);
    expect(build.split('\n')[0]).toBe(`Use the BuilderLexicon builder lexicon (${ORIGIN} · MCP: ${ORIGIN}/mcp · Skill: ${ORIGIN}/SKILL.md).`);
    expect(build).toContain('Apply these domain standards to what we are building:');
    expect(build).toContain('- **Table Grain** (`table-grain`): ');
    expect(build).toContain('Avoid: joining mismatched grains without pre-aggregation.');
    expect(build).toContain(`GET ${ORIGIN}/api/terms.json`);
    const review = buildPrompt(['fanout-join'], 'review', ORIGIN);
    expect(review).toMatch(/Audit the existing PR/);
    expect(review).toContain('Flag: SELECT DISTINCT band-aids');
    expect(buildPrompt([], 'build', ORIGIN)).toContain('reframe_request');
  });

  it('emits one compact line per term for ?format=text', () => {
    const lines = termsAsText(TERMS, ORIGIN).trim().split('\n');
    expect(lines).toHaveLength(844); // 843 terms + header (Contract change (PR A): +product-management domain (18 terms, 2 voices))
    // v2 contract: catalog order is now domain order, so data-engineering terms come first.
    expect(lines[1]).toMatch(/^idempotency \| Idempotency \| data-engineering \| /);
    expect(lines.find((l) => l.startsWith('table-grain |'))).toMatch(/^table-grain \| Table Grain \| data-modeling-architecture \| One row per explicit entity/);
  });

  it('builds a DefinedTermSet with all 843 DefinedTerms and a SKILL.md with name: builderlexicon', () => {
    const set = definedTermSetJsonLd(ORIGIN);
    expect(set['@type']).toBe('DefinedTermSet');
    expect(set['@id']).toBe(`${ORIGIN}/#lexicon`);
    expect(set.name).toBe('BuilderLexicon');
    expect(set.url).toBe(`${ORIGIN}/`);
    expect(set.creator).toEqual({ '@type': 'Person', name: 'Dave Kim', url: 'https://davekim.dev/' });
    expect('alternateName' in set).toBe(false);
    expect(set.hasDefinedTerm).toHaveLength(843); // Contract change (PR A): +product-management domain (18 terms, 2 voices)
    expect(set.hasDefinedTerm.find((t: { termCode: string }) => t.termCode === 'table-grain')).toMatchObject({ '@type': 'DefinedTerm', name: 'Table Grain', url: `${ORIGIN}/terms/table-grain` });
    const skill = buildSkillMd(ORIGIN);
    expect(skill.startsWith('---\nname: builderlexicon\ndescription: ')).toBe(true);
    // v2 contract: SKILL.md is the verbatim spec §4 text with the serving origin swapped in.
    expect(skill).toContain(`claude mcp add --transport http builderlexicon ${ORIGIN}/mcp`);
    expect(skill).not.toContain('https://builderlexicon.com');
  });
});
