import { reframeRequest, sharpenSpec, searchTerms, buildPrompt, termsAsText, closestSlugs, definedTermSetJsonLd, buildSkillMd } from '../src/lib/lexicon';
import { TERMS, promptRule } from '../src/data/terms';
import { stem, stemmedSeq } from '../src/lib/search/text';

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
    // Uppercase LoAF or browser-perf context still grounds to main-thread-long-tasks-yielding.
    expect(reframeRequest('inspect LoAF timings for main-thread jank').recommendedTerms.map((t) => t.slug)).toContain('main-thread-long-tasks-yielding');
    // Natural-language symptom prompts ground via curated symptom synonyms.
    expect(
      reframeRequest('typing quickly in our search box causes older slower API responses to overwrite newer results').recommendedTerms.map((t) => t.slug),
    ).toContain('request-race-abort-controller');
  });

  it('recognises a literal slug in the request', () => {
    expect(reframeRequest('we need table-grain checks').recommendedTerms[0].slug).toBe('table-grain');
  });

  it('surfaces agent terms for an agent request', () => {
    const got = reframeRequest('build an autonomous AI agent with tools that can run SQL').recommendedTerms.map((t) => t.slug);
    expect(got).toEqual(expect.arrayContaining(['deterministic-guardrails', 'tool-calling-schema']));
  });

  it('does not duplicate promptRule twice in reframedPromptScaffold and tailors the footer for non-SQL requests', () => {
    const agent = reframeRequest('build a multi-agent workflow that will not hallucinate or loop forever', { origin: ORIGIN });
    expect(agent.recommendedTerms.length).toBeGreaterThan(0);
    for (const rec of agent.recommendedTerms) {
      const term = TERMS.find((t) => t.slug === rec.slug)!;
      const rule = promptRule(term);
      const occurrences = agent.reframedPromptScaffold.split(rule).length - 1;
      expect(occurrences, `promptRule occurrences for ${rec.slug}`).toBe(1);
    }
    expect(agent.reframedPromptScaffold).not.toMatch(/Before writing code or SQL, state the grain/i);

    const marketing = reframeRequest('where should we spend ad budget across channels for marketing roi', { origin: ORIGIN });
    expect(marketing.recommendedTerms.length).toBeGreaterThan(0);
    expect(marketing.reframedPromptScaffold).not.toMatch(/Before writing code or SQL, state the grain/i);

    const sql = reframeRequest('make our warehouse AI-ready and fix table-grain joins', { origin: ORIGIN });
    expect(sql.reframedPromptScaffold).toMatch(/SQL/i);
  });

  it.each([
    'Only report success if every file was saved',
    'Build a desktop markdown editor with tabs',
    'Calculate the date range between two holidays',
    'Keep the customer notes history up to date',
  ])('does not let generic legacy triggers solo-poison "%s"', (prompt) => {
    expect(reframeRequest(prompt).recommendedTerms).toEqual([]);
  });

  it('preserves companions and multi-generic convergence when generic triggers are demoted', () => {
    const slugs = reframeRequest('Implement keyset pagination with retries.').recommendedTerms.map((t) => t.slug);
    expect(slugs[0]).toBe('keyset-cursor-pagination');
    expect(slugs).toContain('idempotency');

    const paymentRetry = reframeRequest('A payment retry creates duplicate charges.').recommendedTerms.map((t) => t.slug);
    expect(paymentRetry[0]).toBe('idempotency');
  });

  it.each([
    [
      'Our SQL query comes back completely empty whenever the imported unsubscribe list contains a NULL email address.',
      'not-in-null-empty-set-trap',
      'cohort-retention',
      'unsubscribe',
    ],
    [
      'Rounding invoice totals like $1.005 to the nearest cent drops a penny because floating point cents accumulate error.',
      'floating-point-vs-numeric-money',
      'fanout-join',
      'invoice',
    ],
    [
      'Our bulk export endpoint reports success even when some files were not written and partial failures are silently dropped.',
      'batch-bulk-endpoint-partial-failure',
      'semantic-layer',
      'bulk',
    ],
    [
      'Can we parallelize gz compression if the archive is splittable?',
      'file-compression-splittability',
      'semantic-layer',
      'splittable',
    ],
  ])('rescues high-signal symptom prompt via calibrated BM25F breakout -> %s', (prompt, expectedTop, forbiddenSlug, surfaceWord) => {
    const res = reframeRequest(prompt);
    expect(res.recommendedTerms[0]?.slug).toBe(expectedTop);
    expect(res.recommendedTerms[0]?.matched.join(' ')).toContain(surfaceWord);
    expect(res.recommendedTerms.map((t) => t.slug)).not.toContain(forbiddenSlug);
  });

  it('scopes breakout and generic-corroboration exclusions cleanly without regressing curated bug reports', () => {
    // Scope exclusions block fuzzy BM25F breakout and generic-trigger corroboration (including contractions & split out-of-scope clauses).
    expect(reframeRequest('We are not building an invoice rounding floating point cent calculator').recommendedTerms).toEqual([]);
    expect(reframeRequest("We're not building an invoice rounding floating point cent calculator.").recommendedTerms).toEqual([]);
    expect(reframeRequest("I'm not building an invoice rounding floating point cent calculator.").recommendedTerms).toEqual([]);
    expect(reframeRequest('The line chart looks inflated. There is no need for totals or joins.').recommendedTerms).toEqual([]);
    expect(
      reframeRequest(
        'There is no need for billing, including rounding invoice totals to the nearest cent with floating point arithmetic.',
      ).recommendedTerms,
    ).toEqual([]);
    expect(
      reframeRequest(
        'There is no rounding invoice totals to the nearest cent with floating point arithmetic because the client cut it and it is out of scope.',
      ).recommendedTerms,
    ).toEqual([]);

    const excludedGeneric = reframeRequest(
      'Use cursor pagination. There is no need for a warehouse report that sums totals after a join',
    ).recommendedTerms.map((t) => t.slug);
    expect(excludedGeneric[0]).toBe('keyset-cursor-pagination');
    expect(excludedGeneric).not.toContain('fanout-join');

    const directiveContrast = reframeRequest(
      'Implement cursor pagination for directory records instead of rounding invoice totals to the nearest cent with floating point arithmetic',
    ).recommendedTerms.map((t) => t.slug);
    expect(directiveContrast[0]).toBe('keyset-cursor-pagination');
    expect(directiveContrast).not.toContain('floating-point-vs-numeric-money');

    const coordinatedDirective = reframeRequest(
      'Use a search box and use cursor pagination instead of rounding invoice totals to the nearest cent with floating point arithmetic.',
    ).recommendedTerms.map((t) => t.slug);
    expect(coordinatedDirective[0]).toBe('keyset-cursor-pagination');
    expect(coordinatedDirective).not.toContain('floating-point-vs-numeric-money');

    const politeDirectiveContrast = reframeRequest(
      'Could you use cursor pagination instead of rounding invoice totals to the nearest cent with floating point arithmetic?',
    ).recommendedTerms.map((t) => t.slug);
    expect(politeDirectiveContrast[0]).toBe('keyset-cursor-pagination');
    expect(politeDirectiveContrast).not.toContain('floating-point-vs-numeric-money');

    const mixedPolarity = reframeRequest(
      'There is no search box and rounding invoice totals to the nearest cent with floating point arithmetic loses a penny',
    ).recommendedTerms.map((t) => t.slug);
    expect(mixedPolarity[0]).toBe('floating-point-vs-numeric-money');

    const symptomNegation = reframeRequest(
      'Postgres is not using the index when filtering out customers whose unsubscribe email is NULL in an imported list',
    ).recommendedTerms.map((t) => t.slug);
    expect(symptomNegation[0]).toBe('not-in-null-empty-set-trap');

    // Curated bug-report phrasing and third-person "creates/adds/writes ... instead of ..." never regress.
    expect(
      reframeRequest('The app is not using the cursor pagination we implemented.').recommendedTerms[0]?.slug,
    ).toBe('keyset-cursor-pagination');
    expect(
      reframeRequest('There is no idempotency key; as a result, payment retries charge customers twice.').recommendedTerms.map((t) => t.slug),
    ).toContain('idempotency');
    expect(
      reframeRequest('The migration adds a NOT NULL column instead of backfilling first.').recommendedTerms.map((t) => t.slug),
    ).toContain('backfill');
    expect(
      reframeRequest('The report uses created_at instead of event time.').recommendedTerms.map((t) => t.slug),
    ).toContain('late-arriving-data');
    expect(
      reframeRequest('Why does the app use a fixed CSS ease instead of preserving thumb momentum?').recommendedTerms.map((t) => t.slug),
    ).toContain('velocity-inheriting-spring-gestures');
  });

  it('scopes acronym breakout guards per document so causal IV never blocks options implied volatility', () => {
    const optionsIv = reframeRequest('Calculate iv across option strikes and expiry').recommendedTerms.map((t) => t.slug);
    expect(optionsIv[0]).toBe('implied-volatility-surface-skew');
    expect(optionsIv).not.toContain('instrumental-variables');

    expect(
      reframeRequest('Bake a loaf during the long afternoon while the main tasks take longer than expected').recommendedTerms,
    ).toEqual([]);
  });

  it('grounds zero-jargon metaphor requests via agent-extracted concepts without companion padding or off-domain noise', () => {
    const metaphor = 'Branches only report stock readings when counts change, so quiet Sundays look empty on the chart.';
    expect(reframeRequest(metaphor).recommendedTerms).toEqual([]);

    const grounded = reframeRequest(metaphor, {
      concepts: ['semi-additive inventory balance', 'date spine gap filling'],
      maxTerms: 4,
    });
    expect(grounded.recommendedTerms.map((t) => t.slug)).toEqual(['date-spine-gap-filling', 'semi-additive-facts']);

    // Single-concept grounding suppresses uncorroborated companion padding by default, unless includeCompanions: true is requested.
    const singleFocused = reframeRequest('Customers find another workspace organization document in their bulk download.', {
      concepts: ['object-level authorization IDOR'],
      maxTerms: 4,
    });
    expect(singleFocused.recommendedTerms.map((t) => t.slug)).toEqual(['idor-bola-object-level-authz']);

    const withCompanions = reframeRequest('Customers find another workspace organization document in their bulk download.', {
      concepts: ['object-level authorization IDOR'],
      includeCompanions: true,
      maxTerms: 4,
    });
    expect(withCompanions.recommendedTerms.length).toBeGreaterThan(1);

    // Off-domain or stdlib concept hypotheses must return 0 terms rather than snapping to weak lexical overlaps.
    expect(
      reframeRequest('Format each contact record as a vCard 3.0 export file.', {
        concepts: ['vCard 3.0 contact formatting', 'CLI flag argument parser', 'sourdough bread fermentation'],
      }).recommendedTerms,
    ).toEqual([]);

    // Single-word leading-title prefixes, generic idioms, zero-identity phrases, and syntax-stripped stems must not rescue off-domain terms.
    for (const concept of [
      'data',
      'expand',
      'part',
      'one row per',
      'expand mapping',
      'scheduler instances per tenant',
      'expand (all) tenant mapping',
      'part of the component styles',
    ]) {
      expect(reframeRequest('Please help with this.', { concepts: [concept] }).recommendedTerms, concept).toEqual([]);
    }

    // Distinct-casing variants within a concept slot preserve uppercase acronym evidence regardless of order.
    expect(reframeRequest('Please help with this.', { concepts: ['iv', 'IV'] }).recommendedTerms.map((t) => t.slug)).toContain(
      'instrumental-variables',
    );
    expect(reframeRequest('Please help with this.', { concepts: ['IV', 'iv'] }).recommendedTerms.map((t) => t.slug)).toContain(
      'instrumental-variables',
    );

    // An excluded/negated mechanism in `request` must not be reintroduced even when `concepts` adds qualifier words not in `request`.
    const contrast = reframeRequest(
      'Implement cursor pagination for directory records instead of rounding invoice totals to the nearest cent with floating point arithmetic.',
      { concepts: ['keyset cursor pagination', 'floating point money rounding'] },
    ).recommendedTerms.map((t) => t.slug);
    expect(contrast).toEqual(['keyset-cursor-pagination']);

    expect(
      reframeRequest('Build a directory. Floating point rounding is out of scope.', {
        concepts: ['floating point rounding errors'],
      }).recommendedTerms,
    ).toEqual([]);
    expect(
      reframeRequest('Implement money transfers. Floating point rounding is out of scope.', {
        concepts: ['floating point rounding errors'],
      }).recommendedTerms,
    ).toEqual([]);
    expect(
      reframeRequest('LATE is out of scope.', {
        concepts: ['local average treatment effect'],
      }).recommendedTerms,
    ).toEqual([]);
    // Excluded docs cannot re-enter through generic corroboration from a surviving sibling concept or companion expansion.
    expect(
      reframeRequest('Adjust the window height on scroll. List virtualization is out of scope.', {
        concepts: ['list virtualization', 'layout thrashing'],
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['layout-thrashing-reflow']);
    expect(
      reframeRequest('IV is out of scope.', {
        concepts: ['LATE', 'IV'],
        includeCompanions: true,
      }).recommendedTerms.map((t) => t.slug),
    ).not.toContain('instrumental-variables');
    // Imperative verb prohibitions ("Do not use X", "Avoid using X") and directive ", not X" contrasts exclude concepts,
    // while bare "No ...", "without ...", and present-progressive "We're not using ..." stay intact so bug/failure-mode reports never regress.
    expect(
      reframeRequest('Do not use floating point rounding.', {
        concepts: ['floating point rounding errors'],
      }).recommendedTerms,
    ).toEqual([]);
    expect(
      reframeRequest('Use integer cents, not floating point rounding.', {
        concepts: ['floating point rounding errors'],
      }).recommendedTerms.map((t) => t.slug),
    ).not.toContain('floating-point-vs-numeric-money');
    // Mixed-clause and multiline exclusions preserve affirmative directives in both orders and preserve declarative/existential/failure-mode reports.
    expect(reframeRequest('No need for offset pagination, use keyset pagination.').recommendedTerms.map((t) => t.slug)).toContain(
      'keyset-cursor-pagination',
    );
    expect(
      reframeRequest('Use keyset pagination, because offset pagination is out of scope.').recommendedTerms.map((t) => t.slug),
    ).toContain('keyset-cursor-pagination');
    expect(
      reframeRequest('Fix layout thrashing when adjusting the window height on scroll. List virtualization is out of scope.', {
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['layout-thrashing-reflow']);
    expect(
      reframeRequest('Fix layout thrashing when adjusting the window height on scroll. List virtualization is out of scope.', {
        concepts: ['list virtualization', 'layout thrashing'],
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['layout-thrashing-reflow']);
    for (const compound of [
      'Use DiD and do not use IV.',
      'Use DiD, but do not use IV.',
      'Use DiD, avoid using IV.',
      'Do not use IV and implement DiD.',
      'Use DiD. Do not use IV.',
      'Use DiD\nDo not use IV.',
      'Do not use IV\nUse DiD.',
      'Use DiD\ndo not use IV.',
      'Do not use IV\nuse DiD.',
      '- Use DiD\n- Do not use IV.',
      'Use DiD instead\nof IV.',
      'Use DiD, IV is out of scope.',
      'Use DiD, you must not use IV.',
      "We will use DiD but won't use IV.",
      "Use DiD, we don't need IV.",
      'We should use DiD and should not use IV.',
      'Use DiD while you must not use IV.',
      'Use DiD and not IV.',
      'Use DiD or not IV.',
      'Use DiD or not `IV`.',
      'Use DiD or not (IV).',
      'Use DiD or not ::part.',
      'Use DiD, or not IV.',
      'Use DiD\nand not IV.',
      'Use DiD. Not modeling IV.',
      'Use DiD. We are not building IV.',
      'Do not use IV\nor\nuse DiD.',
      'Do not use instrumental\nvariables, use DiD.',
      'Use DiD, not IV and not LATE.',
      'Use DiD, not IV, because the instrument is weak.',
      "We don't use IV, so use DiD.",
      "We don't use IV, so we will use DiD.",
      'Run DiD, not IV.',
      'Apply DiD instead of IV.',
      "Use DiD for the rollout analysis, but skip IV since it's out of scope.",
      "Use DiD, and skip IV since it's out of scope.",
      'Do not use IV for this build\nUse DiD.',
      'Do not use IV for this run\nUse DiD.',
      'Do not use IV for production use\nUse DiD.',
      'Build checkout. Avoid\nusing IV and use DiD.',
    ]) {
      expect(reframeRequest(compound, { includeCompanions: false }).recommendedTerms.map((t) => t.slug), compound).toEqual([
        'difference-in-differences',
      ]);
    }
    expect(
      reframeRequest("Use DiD for the rollout analysis, but skip IV since it's out of scope.", {
        concepts: ['difference in differences'],
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['difference-in-differences']);
    for (const wrappedProhibition of [
      'Do not use IV because the instrument is weak.',
      'Do not use IV because the IV estimate is biased.',
      'Do not use IV because we tried it and found IV unreliable.',
      'Do not use IV because we tried it and we found IV unreliable.',
      'Do not use IV since the IV assumptions fail.',
      "Do not use DiD because parallel trends don't hold.",
      'Do not use DiD because the parallel trends assumption failed.',
      'Do not use DiD because the parallel trends assumption is failing.',
      'Do not use DiD because parallel trends were tested and failed.',
      "Do not use DiD because we checked and we know parallel trends don't hold.",
      'Not building a date spine.',
      "We're not building a date spine.",
      'There is no idempotency key, but it is out of scope.',
      "There is no idempotency key, but it's out of scope.",
      "There is no idempotency key, and it's out of scope.",
      "We don't use IV, and the backfill is so slow.",
      "We don't use IV, and the backfill is so expensive.",
      'IV is out of scope.',
      'IV is out\nof scope.',
      'IV is out\r\n  of scope.',
      'Do not use IV or DiD.',
      'Do not use IV\nor DiD.',
      'Do not use IV\r\n  or DiD.',
      'Do not use IV or\nDiD.',
      'Do not use instrumental\nvariables or LATE.',
      'Do not use instrumental\nvariables or DiD.',
      'Do not use instrumental\r\n  variables or DiD.',
      'Do not use\nIV here.',
      'Do not\n  use IV.',
      'We must not\n  use IV here.',
      'Do not use\r\nIV here.',
      'Do not prefer\nIV here.',
      'Do not create\nIV.',
      'Do not choose IV.',
      'Do not choose\nIV.',
      'Do not choose\r\n  IV.',
      'Do not support\n  IV.',
      'Do not use IV, DiD, or LATE.',
      'Do not use IV,\n  DiD, or LATE.',
    ]) {
      expect(reframeRequest(wrappedProhibition, { includeCompanions: false }).recommendedTerms, wrappedProhibition).toEqual([]);
      const prohibitedConcepts: string[] = [];
      if (/\b(?:IV|instrumental)\b/.test(wrappedProhibition)) prohibitedConcepts.push('IV');
      if (/\bDiD\b/.test(wrappedProhibition)) prohibitedConcepts.push('DiD');
      if (/\bparallel trends\b/i.test(wrappedProhibition)) prohibitedConcepts.push('parallel trends');
      if (/\bdate spine\b/i.test(wrappedProhibition)) prohibitedConcepts.push('date spine');
      if (/\bLATE\b/.test(wrappedProhibition)) prohibitedConcepts.push('LATE');
      if (/\bidempotency\b/i.test(wrappedProhibition)) prohibitedConcepts.push('idempotency');
      expect(
        reframeRequest(wrappedProhibition, { concepts: prohibitedConcepts, includeCompanions: false }).recommendedTerms,
        `${wrappedProhibition} (concepts)`,
      ).toEqual([]);
    }
    for (const wrappedContrastDid of [
      'Use DiD instead of IV\nor LATE.',
      'Instead of IV\nor LATE, use DiD.',
      'Instead of IV\nor LATE, we use DiD.',
    ]) {
      expect(
        reframeRequest(wrappedContrastDid, { concepts: ['IV', 'LATE', 'DiD'], includeCompanions: false }).recommendedTerms.map((t) => t.slug),
        wrappedContrastDid,
      ).toEqual(['difference-in-differences']);
    }
    for (const resumedContrast of [
      ['Instead of IV, the team uses synthetic control, and we add placebo tests.', ['synthetic-control', 'parallel-trends-assumption']],
      ['Instead of IV, synthetic control is used, and placebo tests run, too.', ['synthetic-control', 'parallel-trends-assumption']],
      ['Instead of IV, synthetic control is used, and we add placebo tests.', ['synthetic-control', 'parallel-trends-assumption']],
      ['Instead of IV, synthetic control works, and we add placebo tests.', ['synthetic-control', 'parallel-trends-assumption']],
      ['Use DiD instead of IV, the parallel trends assumption is checked.', ['difference-in-differences', 'parallel-trends-assumption']],
      ['Use DiD instead of IV, using event-study plots or placebo tests.', ['difference-in-differences', 'parallel-trends-assumption']],
    ] as const) {
      const reqOnlySlugs = reframeRequest(resumedContrast[0], { includeCompanions: false }).recommendedTerms.map((t) => t.slug);
      expect(reqOnlySlugs, `${resumedContrast[0]} (request-only)`).toEqual(expect.arrayContaining([...resumedContrast[1]]));
      expect(reqOnlySlugs, `${resumedContrast[0]} (request-only)`).not.toContain('instrumental-variables');
      const slugs = reframeRequest(resumedContrast[0], {
        concepts: ['IV', ...resumedContrast[1]],
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug);
      expect(slugs, resumedContrast[0]).toEqual(expect.arrayContaining([...resumedContrast[1]]));
      expect(slugs, resumedContrast[0]).not.toContain('instrumental-variables');
    }
    expect(
      reframeRequest('Do not use DiD because the parallel trends check passed and the data pipeline failed.', {
        concepts: ['parallel trends'],
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug),
    ).toContain('parallel-trends-assumption');
    // Non-recursive contrast comma scanner: 65 comma segments and long whitespace runs complete in < 20 ms without backtracking explosion.
    const t0 = performance.now();
    reframeRequest(`Instead of ${Array.from({ length: 65 }, (_, k) => (k === 1 ? 'the x' : 'x')).join(', ')}.`);
    reframeRequest(`Use DiD instead of IV, using${' '.repeat(2000)}event-study plots.`);
    expect(performance.now() - t0).toBeLessThan(20);
    for (const contrastCompound of [
      'Use DiD instead of IV and implement idempotency.',
      'Instead of IV, use DiD and implement idempotency.',
      'Use DiD instead of IV and focus on idempotency keys.',
      'Use DiD instead of IV, and we will add idempotency.',
    ]) {
      const slugs = reframeRequest(contrastCompound, { includeCompanions: false }).recommendedTerms.map((t) => t.slug);
      expect(slugs, contrastCompound).toEqual(expect.arrayContaining(['difference-in-differences', 'idempotency']));
      expect(slugs, contrastCompound).not.toContain('instrumental-variables');
    }
    for (const gerundContrast of [
      'Instead of using IV, implementing DiD, or estimating LATE, we use a synthetic control.',
      'Use a synthetic control instead of using IV, using DiD, or estimating LATE.',
      'Use a synthetic control instead of IV, using DiD, or estimating LATE.',
      'Use a synthetic control instead of IV, using DiD, using LATE, or estimating ATE.',
      'Use a synthetic control instead of IV, DiD, or LATE.',
      'Use a synthetic control instead of the IV estimator, the DiD estimator, or LATE.',
      'Use a synthetic control instead of the IV estimate, the DiD design, or LATE.',
      'Use a synthetic control instead of the IV estimator, the DiD estimator, and LATE.',
      'Instead of the IV estimator, the DiD estimator, or LATE, use a synthetic control.',
      'Instead of the IV estimate, the DiD design, or LATE, use a synthetic control.',
      'Instead of the IV estimator, the DiD estimator, and LATE, donor pools construct a synthetic control.',
      'Instead of the IV estimator, the DiD estimator, or LATE, donor pools construct a synthetic control.',
      'Use a synthetic control rather than the IV estimator, the DiD estimator, or LATE.',
      'Use synthetic control, not IV, because DiD is out of scope.',
    ]) {
      expect(
        reframeRequest(gerundContrast, {
          includeCompanions: false,
        }).recommendedTerms.map((t) => t.slug),
        gerundContrast,
      ).toEqual(['synthetic-control']);
      const contrastConcepts = ['IV', 'DiD', 'synthetic control', ...(gerundContrast.includes('LATE') ? ['LATE'] : [])];
      expect(
        reframeRequest(gerundContrast, {
          concepts: contrastConcepts,
          includeCompanions: false,
        }).recommendedTerms.map((t) => t.slug),
        `${gerundContrast} (concepts)`,
      ).toEqual(['synthetic-control']);
    }
    expect(
      reframeRequest('Instead of using IV and implementing DiD, use a date spine.', {
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['date-spine-gap-filling']);
    expect(
      reframeRequest('Use integer cents and do not use floating point rounding.', {
        concepts: ['floating point rounding errors'],
      }).recommendedTerms.map((t) => t.slug),
    ).not.toContain('floating-point-vs-numeric-money');
    // Independent contract table for every supported directive verb across single-line, LF/CRLF/indented wraps, new-directive separation, contrast resumption, and audit coverage.
    const directiveVerbs = [
      'use',
      'build',
      'implement',
      'add',
      'include',
      'apply',
      'introduce',
      'enable',
      'run',
      'rely on',
      'create',
      'write',
      'design',
      'prefer',
      'choose',
      'switch',
      'migrate',
      'keep',
      'enforce',
      'require',
      'handle',
      'support',
      'make',
      'preserve',
      'route',
      'emit',
      'focus',
      'focus on',
      'stick',
      'stick to',
      'stick with',
      'go with',
    ];
    for (const verb of directiveVerbs) {
      const capVerb = `${verb[0].toUpperCase()}${verb.slice(1)}`;
      expect(reframeRequest(`Do not ${verb} IV.`, { concepts: ['IV'], includeCompanions: false }).recommendedTerms, `single: ${verb}`).toEqual([]);
      expect(reframeRequest(`Do not ${verb}\nIV.`, { concepts: ['IV'], includeCompanions: false }).recommendedTerms, `LF: ${verb}`).toEqual([]);
      expect(reframeRequest(`Do not ${verb}\r\n  IV.`, { includeCompanions: false }).recommendedTerms, `CRLF indent: ${verb}`).toEqual([]);
      expect(
        reframeRequest(`Do not use IV for this build\n${capVerb} DiD.`, { includeCompanions: false }).recommendedTerms.map((t) => t.slug),
        `split directive: ${verb}`,
      ).toEqual(['difference-in-differences']);
      expect(
        reframeRequest(`${capVerb} DiD instead of IV and ${verb} idempotency keys.`, {
          includeCompanions: false,
        }).recommendedTerms.map((t) => t.slug),
        `contrast: ${verb}`,
      ).toEqual(expect.arrayContaining(['difference-in-differences', 'idempotency']));
      expect(sharpenSpec(`Do not ${verb}\n  IV.`).coveredTerms.map((c) => c.slug), `audit wrap: ${verb}`).not.toContain(
        'instrumental-variables',
      );
    }
    for (const absenceReport of [
      'No idempotency key is sent by the client.',
      'No idempotency key persists.',
      'No idempotency key is sent, but batching is out of scope.',
      'Batching is out of scope, and no idempotency key is sent.',
      'Batching is out of scope, no idempotency key persists.',
      'Do not use batching, and no idempotency key is sent.',
      'Do not use batching\nno idempotency key is sent.',
      'Do not use batching\nNo idempotency key is sent.',
      'Do not use batching\nwe are not using idempotency keys yet.',
      "don't use IV\nretries double charge customers",
      'Use DiD instead of IV\nidempotency keys are missing on retries',
      'Do not use batching because no idempotency key is sent.',
      'Do not use automatic retries because no idempotency key is sent.',
      'Do not use automatic retries because idempotency keys fail to dedupe.',
      'Do not use batching because we are not using idempotency keys yet.',
      "We don't use idempotency keys, causing duplicate charges.",
      "We don't use idempotency keys, causing duplicate charges, so add logging.",
      "We don't use idempotency keys, so requests are processed twice.",
      "We don't use idempotency keys, so new requests are processed twice.",
      "We don't use idempotency keys, so many requests are processed twice.",
      "We don't use idempotency keys, so late retries double-charge customers.",
      "We don't use idempotency keys, so retries cause duplicate charges.",
      "We don't use idempotency keys, so we keep double-charging customers on retries.",
      "We don't use idempotency keys, so we run into duplicate charges.",
      "We don't use idempotency keys, so we don't detect duplicate requests.",
      "We don't use idempotency keys, so we have no way to deduplicate retries.",
      "There is no idempotency key, but skip IV since it's out of scope.",
      "There is no idempotency key, and skip IV since it's out of scope.",
      "There is no idempotency key, we use DiD, and there is no forecasting module because it's out of scope.",
      'Add checkout retries, not more than one idempotency key per order.',
      'Add checkout retries, not a single client sends an idempotency key.',
      'Use retries, not using idempotency keys causes duplicates.',
      'Add checkout retries, but not every client sends an idempotency key, so customers get double-charged.',
      'Implement checkout retries and never reuse an idempotency key across orders.',
      'There is no idempotency key, but batching is out of scope.',
    ]) {
      expect(reframeRequest(absenceReport).recommendedTerms.map((t) => t.slug), absenceReport).toContain('idempotency');
      expect(
        reframeRequest(absenceReport, { concepts: ['idempotency'] }).recommendedTerms.map((t) => t.slug),
        `${absenceReport} (concepts)`,
      ).toContain('idempotency');
    }
    expect(
      reframeRequest('No date spine, so quiet Sundays look empty on the chart.').recommendedTerms.map((t) => t.slug),
    ).toContain('date-spine-gap-filling');
    expect(
      reframeRequest('No date spine, so quiet Sundays look empty on the chart.', {
        concepts: ['date spine gap filling', 'semi-additive inventory balance'],
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['date-spine-gap-filling', 'semi-additive-facts']);
    expect(
      reframeRequest("We're not using a date spine, so quiet Sundays look empty on the chart.").recommendedTerms.map((t) => t.slug),
    ).toContain('date-spine-gap-filling');
    expect(
      reframeRequest("We're not using a date spine, so quiet Sundays look empty on the chart.", {
        concepts: ['date spine gap filling', 'semi-additive inventory balance'],
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['date-spine-gap-filling', 'semi-additive-facts']);
    expect(
      reframeRequest("We're not using idempotency keys, so retries double-charge customers.").recommendedTerms.map((t) => t.slug),
    ).toContain('idempotency');
    expect(
      reframeRequest('Implement checkout retries without double charges.', {
        concepts: ['idempotency'],
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug),
    ).toContain('idempotency');
    expect(
      reframeRequest('Design the backtest without look-ahead bias.', {
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug),
    ).toContain('data-leakage');
    expect(
      reframeRequest('No freshness SLA alerts fire when the nightly load fails.').recommendedTerms.map((t) => t.slug),
    ).toContain('freshness-sla');
    expect(
      reframeRequest('No alerts fire when the nightly load fails.', {
        concepts: ['freshness SLA'],
      }).recommendedTerms.map((t) => t.slug),
    ).toContain('freshness-sla');
    const howInstead = reframeRequest('How do we build keyset pagination instead of floating point money rounding?', {
      includeCompanions: false,
    }).recommendedTerms.map((t) => t.slug);
    expect(howInstead).toContain('keyset-cursor-pagination');
    expect(howInstead).not.toContain('floating-point-vs-numeric-money');
    for (const unrelatedScope of [
      'The maintenance window is out of scope.',
      'The browser window is out of scope.',
      'The browser is out of scope. The maintenance window is out of scope.',
    ]) {
      expect(
        reframeRequest(unrelatedScope, {
          concepts: ['list virtualization'],
        }).recommendedTerms.map((t) => t.slug),
        unrelatedScope,
      ).toEqual(['virtualized-list-windowing']);
    }
    expect(reframeRequest('isolate widget styles from part of the host page').recommendedTerms.map((t) => t.slug)).toContain(
      'shadow-dom-style-encapsulation',
    );
    expect(reframeRequest('Review part of the custom CSS and markup for the widget.', { includeCompanions: false }).recommendedTerms).toEqual([]);
    expect(
      reframeRequest('Review part of the custom CSS and markup for the widget. Shadow DOM is out of scope.', {
        includeCompanions: false,
      }).recommendedTerms,
    ).toEqual([]);
    // Rejected syntax stems must not inflate BM25 scores or flip ranking order against sibling candidates.
    expect(reframeRequest('part of Shadow DOM', { includeCompanions: false }).recommendedTerms[0]?.score).toBe(
      reframeRequest('Shadow DOM', { includeCompanions: false }).recommendedTerms[0]?.score,
    );
    expect(reframeRequest('expand (all) dynamic task mapping', { includeCompanions: false }).recommendedTerms[0]?.score).toBe(
      reframeRequest('Dynamic task mapping', { includeCompanions: false }).recommendedTerms[0]?.score,
    );
    expect(
      reframeRequest('Use cursor pagination and isolate widget styles from part of the host page.', {
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(
      reframeRequest('Use cursor pagination and isolate widget styles from the host page.', {
        includeCompanions: false,
      }).recommendedTerms.map((t) => t.slug),
    );

    // When every supplied concept is negated, generic, or excluded, request-only companion expansion stays intact.
    const allFiltered = reframeRequest('Implement keyset pagination with retries.', {
      concepts: ['not fanout join', 'one row per'],
    }).recommendedTerms.map((t) => t.slug);
    expect(allFiltered).toEqual(reframeRequest('Implement keyset pagination with retries.').recommendedTerms.map((t) => t.slug));

    // Concept precision guards:
    // (a) Active concepts must not unlock demoted generic request words (even under includeCompanions: true) or retain generic-only request padding by default.
    expect(
      reframeRequest('Compare store visit counts across mobile visits.', {
        concepts: ['deterministic tie-breaking'],
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['distinct-on-vs-row-number']);
    expect(
      reframeRequest('Group visits by inactivity.', {
        concepts: ['deterministic tie-breaking'],
        includeCompanions: true,
      }).recommendedTerms.map((t) => t.slug),
    ).not.toContain('sessionization');
    expect(
      reframeRequest('Record customer checkout and purchase counts across branches.', {
        concepts: ['family-wise error rate'],
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['multiple-testing-fdr-bonferroni']);

    // (b) Concepts match canonical titles/aliases/synonyms rather than symptom triggerPhrases, strip embedded `without …` modifiers,
    //     and require target-identity coverage on multi-token rescue so partial sub-phrases do not snap to off-domain entries.
    for (const noiseConcept of [
      'column order drift in CSV uploads',
      'ROW_NUMBER over partition by sensor_id',
      'HTTP status error classification on login',
      'two-proportion z-test for conversion rate',
      'verbatim text stream without whitespace trimming',
      'process isolation',
      'untrusted input',
      'field allowlist validation',
      'ARIA alertdialog role with portal rendering',
      "Jensen's inequality",
    ]) {
      expect(
        reframeRequest('Implement the requested handler cleanly.', { concepts: [noiseConcept] }).recommendedTerms,
        noiseConcept,
      ).toEqual([]);
    }

    // (c) Full multi-token identity rescue outcompetes a low-coverage partial alias from another domain, while valid identity rescues stay intact.
    expect(
      reframeRequest('Load delayed device events incrementally without missing late updates.', {
        concepts: ['high-watermark lookback window reprocessing overlap'],
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['incremental-lookback-window']);
    expect(
      reframeRequest('Normalize accented strings before comparing natural keys.', {
        concepts: ['Unicode string canonicalization and entity resolution'],
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['entity-resolution-mdm', 'surrogate-vs-natural-key']);
    expect(
      reframeRequest('Compute per-region rates safely when counts are zero.', {
        concepts: ['zero denominator'],
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['divide-by-zero-nullif-guard']);
    expect(
      reframeRequest('Measure request elapsed duration across NTP adjustments.', {
        concepts: ['monotonic clock'],
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['leader-lease-clock-drift']);
    expect(
      reframeRequest('Evaluate staggered regional store rollouts.', {
        concepts: ['run DiD on regional store rollouts'],
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['difference-in-differences']);
    expect(
      reframeRequest('Secure mobile native sign-in redirects.', {
        concepts: ['use PKCE in OAuth mobile login'],
      }).recommendedTerms.map((t) => t.slug),
    ).toEqual(['oauth2-pkce-token-rotation']);
    for (const [techAlias, expectedSlug] of [
      ['pg_advisory_lock', 'advisory-locks-fencing-tokens'],
      ['acquire pg_advisory_lock during migration', 'advisory-locks-fencing-tokens'],
      ['max.poll.interval.ms', 'consumer-group-rebalancing'],
      ['application/problem+json', 'problem-details-rfc-9457-errors'],
      ['rewrite_data_files', 'compaction-small-files'],
    ] as const) {
      expect(
        reframeRequest('Please help with this.', { concepts: [techAlias] }).recommendedTerms.map((t) => t.slug),
        techAlias,
      ).toEqual([expectedSlug]);
    }
  });

  it('guards syntax-decorated, parenthetical, slash-separated acronym, and everyday aliases accurately', () => {
    expect(reframeRequest('Count the replacement parts needed for 12 bottle assemblies').recommendedTerms).toEqual([]);
    expect(reframeRequest('Expand the abbreviation list in our plain text glossary').recommendedTerms).toEqual([]);
    expect(reframeRequest('Expand (all) acronyms in the text.').recommendedTerms).toEqual([]);
    expect(reframeRequest('Expand (all) scheduler instances in the file list.').recommendedTerms).toEqual([]);
    expect(
      reframeRequest('Please help with this.', {
        concepts: ['expand (all) scheduler instances'],
      }).recommendedTerms,
    ).toEqual([]);
    expect(reframeRequest('Please expand (see below) the summary paragraph.').recommendedTerms).toEqual([]);
    expect(reframeRequest('Give me the daily closing total, one row per day, oldest first').recommendedTerms).toEqual([]);
    expect(reframeRequest('Ship three cardboard packages before the holiday window closes').recommendedTerms).toEqual([]);
    expect(reframeRequest('The daily report arrived late yesterday').recommendedTerms).toEqual([]);
    expect(reframeRequest('The daily report arrived late yesterday', { concepts: ['late'] }).recommendedTerms).toEqual([]);
    expect(reframeRequest('Please help with this.', { concepts: ['late'] }).recommendedTerms).toEqual([]);

    // Uppercase LATE, context-cued lowercase `late`, and slash-separated acronyms on raw text still match, and real ::part / expand() syntax grounds cleanly.
    expect(reframeRequest('Estimate LATE').recommendedTerms.map((t) => t.slug)).toContain('local-average-treatment-effect');
    for (const lateVariant of ['late', 'Late', 'LATE']) {
      expect(
        reframeRequest('Estimate the treatment effect.', { concepts: [lateVariant] }).recommendedTerms.map((t) => t.slug),
        `treatment effect + ${lateVariant}`,
      ).toEqual(['local-average-treatment-effect']);
      expect(
        reframeRequest('Estimate LATE.', { concepts: [lateVariant] }).recommendedTerms.map((t) => t.slug),
        `Estimate LATE + ${lateVariant}`,
      ).toEqual(['local-average-treatment-effect']);
      for (const excludedLateReq of [
        'Estimate the treatment effect, but we must not use the late estimator.',
        'Estimate the treatment effect, but we must not use the LATE estimator.',
        'Use a causal model instead of late.',
      ]) {
        expect(reframeRequest(excludedLateReq).recommendedTerms, `${excludedLateReq} (no concepts)`).toEqual([]);
        expect(
          reframeRequest(excludedLateReq, { concepts: [lateVariant] }).recommendedTerms,
          `${excludedLateReq} + ${lateVariant}`,
        ).toEqual([]);
      }
      expect(
        reframeRequest('Use DiD for the treatment effect, not `late`.', {
          concepts: [lateVariant],
          includeCompanions: false,
        }).recommendedTerms.map((t) => t.slug),
        `not \`late\` + ${lateVariant}`,
      ).toEqual(['difference-in-differences']);
      const withDefaultCompanions = reframeRequest('Use DiD for the treatment effect, not `late`.', {
        concepts: [lateVariant],
      }).recommendedTerms.map((t) => t.slug);
      expect(withDefaultCompanions, `default companions + ${lateVariant}`).toEqual(
        reframeRequest('Use DiD for the treatment effect, not `late`.').recommendedTerms.map((t) => t.slug),
      );
      expect(withDefaultCompanions, `default companions excludes LATE + ${lateVariant}`).not.toContain(
        'local-average-treatment-effect',
      );
    }
    for (const otherLowerExcl of [
      ['Estimate the causal effect, but do not use iv.', 'iv', 'IV'],
      ['Run an experiment for treatment uplift, but do not use ate.', 'ate', 'ATE'],
    ] as const) {
      expect(reframeRequest(otherLowerExcl[0], { concepts: [otherLowerExcl[1]] }).recommendedTerms, otherLowerExcl[0]).toEqual([]);
      expect(reframeRequest(otherLowerExcl[0], { concepts: [otherLowerExcl[2]] }).recommendedTerms, otherLowerExcl[0]).toEqual([]);
    }
    expect(reframeRequest('Please help with this.', { concepts: ['LATE'] }).recommendedTerms.map((t) => t.slug)).toEqual([
      'local-average-treatment-effect',
    ]);
    expect(reframeRequest('Compare DiD/IV for the analysis.').recommendedTerms.map((t) => t.slug)).toEqual(
      expect.arrayContaining(['difference-in-differences', 'instrumental-variables']),
    );
    expect(reframeRequest('Expose internal button styles with ::part on our web component').recommendedTerms.map((t) => t.slug)).toContain(
      'shadow-dom-style-encapsulation',
    );
    expect(reframeRequest('Fan out per-partition tasks in Airflow using expand()').recommendedTerms.map((t) => t.slug)).toContain(
      'dynamic-task-mapping',
    );
    const dottedExpand = reframeRequest('Use task.expand(day=dates) in the workflow.');
    expect(dottedExpand.recommendedTerms.map((t) => t.slug)).toContain('dynamic-task-mapping');
    expect(dottedExpand.recommendedTerms.find((t) => t.slug === 'dynamic-task-mapping')?.matched).toContain('expand()');

    // sharpenSpec mention detection likewise requires ::part / expand() call syntax instead of matching parenthetical prose.
    const plainAudit = sharpenSpec('Break the migration script into three sequential parts and expand (all) the README examples.');
    expect(plainAudit.coveredTerms).toEqual([]);
    const syntaxAudit = sharpenSpec('Style the encapsulated button via ::part and fan out Airflow tasks with expand().');
    expect(syntaxAudit.coveredTerms.map((c) => c.slug)).toEqual(
      expect.arrayContaining(['shadow-dom-style-encapsulation', 'dynamic-task-mapping']),
    );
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

  it('handles clause-level negators ("no", "without", "don\'t", "instead of") without double inversion', () => {
    const noLookback = sharpenSpec('We run an incremental pipeline loading orders with high-water mark and no lookback yet.');
    expect(noLookback.coveredTerms.map((c) => c.slug)).not.toContain('late-arriving-data');
    expect(noLookback.missingCriticalTerms.map((m) => m.slug)).toContain('late-arriving-data');
    expect(noLookback.coveredTerms.map((c) => c.slug)).toContain('incremental-materialization');

    const kfoldInstead = sharpenSpec('We train a time-series demand forecast model using random k-fold instead of walk-forward validation.');
    expect(kfoldInstead.coveredTerms.map((c) => c.slug)).not.toContain('walk-forward-validation');
    expect(kfoldInstead.missingCriticalTerms.map((m) => m.slug)).toContain('walk-forward-validation');
    expect(kfoldInstead.antiPatternFindings.map((a) => a.slug)).toContain('walk-forward-validation');

    const walkForwardInstead = sharpenSpec('We train a time-series demand forecast model using walk-forward validation instead of random k-fold.');
    expect(walkForwardInstead.coveredTerms.map((c) => c.slug)).toContain('walk-forward-validation');
    expect(walkForwardInstead.antiPatternFindings.map((a) => a.slug)).not.toContain('walk-forward-validation');

    const noDistinct = sharpenSpec('Daily revenue model joining orders to order_items. We do not use SELECT DISTINCT.');
    expect(noDistinct.antiPatternFindings.map((a) => a.slug)).not.toContain('fanout-join');

    const dontUse = sharpenSpec("Forecast weekly demand. We don't use walk-forward validation and lack prediction intervals.");
    expect(dontUse.coveredTerms.map((c) => c.slug)).not.toContain('walk-forward-validation');
    expect(dontUse.coveredTerms.map((c) => c.slug)).not.toContain('prediction-interval');
    expect(dontUse.missingCriticalTerms.map((m) => m.slug)).toEqual(expect.arrayContaining(['walk-forward-validation', 'prediction-interval']));

    // Hard-wrapped mid-sentence newlines (indented and unindented) preserve negation scope, and leading-contrast compound/gerund lists cover only affirmed mechanisms.
    for (const wrappedDraft of [
      'Forecast weekly demand. Walk-forward validation is\nnot used yet.',
      'Forecast weekly demand. Walk-forward validation is\n  not used yet.',
    ]) {
      expect(sharpenSpec(wrappedDraft).coveredTerms.map((c) => c.slug), wrappedDraft).not.toContain('walk-forward-validation');
    }
    for (const wrappedDistinct of [
      'Daily revenue model joining orders to order_items. We must never\nuse SELECT DISTINCT to dedupe.',
      'Daily revenue model joining orders to order_items. We must never\n  use SELECT DISTINCT to dedupe.',
    ]) {
      expect(sharpenSpec(wrappedDistinct).antiPatternFindings.map((a) => a.slug), wrappedDistinct).not.toContain('fanout-join');
    }
    const leadingCompound = sharpenSpec('Instead of IV, use DiD and implement idempotency.');
    expect(leadingCompound.coveredTerms.map((c) => c.slug)).toEqual(expect.arrayContaining(['difference-in-differences', 'idempotency']));
    expect(leadingCompound.coveredTerms.map((c) => c.slug)).not.toContain('instrumental-variables');
    const modalCompound = sharpenSpec('Use DiD instead of IV, and we will add idempotency.');
    expect(modalCompound.coveredTerms.map((c) => c.slug)).toEqual(expect.arrayContaining(['difference-in-differences', 'idempotency']));
    expect(modalCompound.coveredTerms.map((c) => c.slug)).not.toContain('instrumental-variables');
    for (const gerundSpec of [
      'Instead of using IV, implementing DiD, or estimating LATE, we use a synthetic control.',
      'Use a synthetic control instead of using IV, using DiD, or estimating LATE.',
      'Use a synthetic control instead of IV, using DiD, or estimating LATE.',
      'Use a synthetic control instead of IV, using DiD, using LATE, or estimating ATE.',
      'Use a synthetic control instead of the IV estimator, the DiD estimator, or LATE.',
      'Use a synthetic control instead of the IV estimate, the DiD design, or LATE.',
      'Instead of the IV estimator, the DiD estimator, or LATE, use a synthetic control.',
      'Instead of the IV estimate, the DiD design, or LATE, use a synthetic control.',
      'Instead of the IV estimator, the DiD estimator, and LATE, donor pools construct a synthetic control.',
      'Use a synthetic control rather than the IV estimator, the DiD estimator, or LATE.',
    ]) {
      const res = sharpenSpec(gerundSpec);
      expect(res.coveredTerms.map((c) => c.slug), gerundSpec).toContain('synthetic-control');
      expect(res.coveredTerms.map((c) => c.slug), gerundSpec).not.toContain('difference-in-differences');
      expect(res.coveredTerms.map((c) => c.slug), gerundSpec).not.toContain('local-average-treatment-effect');
      expect(res.coveredTerms.map((c) => c.slug), gerundSpec).not.toContain('instrumental-variables');
      expect(res.coveredTerms.map((c) => c.slug), gerundSpec).not.toContain('average-treatment-effect');
    }
    for (const coordNotSpec of ['Use DiD and not IV.', 'Use DiD, or not IV.', 'Use DiD or not `IV`.', 'Use DiD or not (IV).', 'Use DiD or not ::part.']) {
      const res = sharpenSpec(coordNotSpec);
      expect(res.coveredTerms.map((c) => c.slug), coordNotSpec).toContain('difference-in-differences');
      expect(res.coveredTerms.map((c) => c.slug), coordNotSpec).not.toContain('instrumental-variables');
      expect(res.coveredTerms.map((c) => c.slug), coordNotSpec).not.toContain('shadow-dom-style-encapsulation');
    }
    expect(
      sharpenSpec('Forecast weekly demand. Keep walk-forward validation whether or not seasonality is strong.').coveredTerms.map((c) => c.slug),
    ).toContain('walk-forward-validation');
    expect(
      sharpenSpec('Forecast weekly demand. Decide whether walk-forward validation is needed or not.').coveredTerms.map((c) => c.slug),
    ).not.toContain('walk-forward-validation');
    for (const emptyWrappedAudit of [
      'Do not use IV,\n  DiD, or LATE.',
      'Do not use IV\nor DiD.',
      'Do not use instrumental\nvariables or DiD.',
      'Do not use instrumental\r\n  variables or DiD.',
      'IV is out\nof scope.',
      'IV is out\r\n  of scope.',
    ]) {
      expect(sharpenSpec(emptyWrappedAudit).coveredTerms, emptyWrappedAudit).toEqual([]);
    }
    for (const sqlDraft of [
      'select distinct o.order_id, o.amount\nfrom orders o\nleft join order_items i on i.order_id = o.order_id\nwhere o.status is not null',
      'Do not use offset pagination\nselect distinct o.order_id, o.amount\nfrom orders o\nleft join order_items i on i.order_id = o.order_id\nwhere o.status is not null',
      'Do not use offset pagination\r\nselect distinct o.order_id, o.amount\r\nfrom orders o\r\nleft join order_items i on i.order_id = o.order_id\r\nwhere o.status is not null',
    ]) {
      expect(sharpenSpec(sqlDraft).antiPatternFindings.map((a) => a.slug), sqlDraft).toContain('fanout-join');
    }
  });

  it('fires while(not done) without suppressing sibling signatures, keeps "never while(true)" suppressed, and scopes walk-forward anti-patterns out of A/B tests', () => {
    const loop = sharpenSpec('Agent tool run_query(args: string) loops while(not done) until it answers.');
    expect(loop.antiPatternFindings.map((a) => a.slug)).toEqual(expect.arrayContaining(['agent-loop-budget', 'tool-calling-schema']));
    expect(loop.coveredTerms.map((c) => c.slug)).not.toContain('sell-through-rate-weeks-supply');

    const negatedLoop = sharpenSpec('Agent tool runner must never use while(true) or while(not done) loops without a max_steps cap.');
    expect(negatedLoop.antiPatternFindings.map((a) => a.slug)).not.toContain('agent-loop-budget');

    const abSpec = sharpenSpec('A/B experiment: we randomly split users 50/50 into control and treatment variants and monitor conversion.');
    expect(abSpec.antiPatternFindings.map((a) => a.slug)).not.toContain('walk-forward-validation');
  });

  it('guards short ambiguous acronyms against lowercase English/code collisions while preserving uppercase exact acronyms', () => {
    const prose = sharpenSpec('Our pipeline did a full refresh because events arrived late as a raw string (str).');
    const covered = prose.coveredTerms.map((c) => c.slug);
    expect(covered).not.toContain('difference-in-differences');
    expect(covered).not.toContain('local-average-treatment-effect');
    expect(covered).not.toContain('sell-through-rate-weeks-supply');
    expect(covered).not.toContain('freshness-sla');

    const upper = sharpenSpec('We estimate DiD and LATE on state rollouts and report weekly STR.');
    expect(upper.coveredTerms.map((c) => c.slug)).toEqual(
      expect.arrayContaining(['difference-in-differences', 'local-average-treatment-effect', 'sell-through-rate-weeks-supply']),
    );
  });

  it('enforces sentence boundaries, safeguard specificity, and anti-pattern negation across Wave 2B domains', () => {
    expect(missingSlugs('Print brochure spec: use 300 DPI photos and zero bleed.')).toContain('vector-vs-raster-bleed-trim');
    expect(missingSlugs('Print poster with 300 DPI and -3 mm bleed.')).toContain('vector-vs-raster-bleed-trim');
    expect(missingSlugs('Print poster with 300 DPI and full bleed.')).toContain('vector-vs-raster-bleed-trim');
    expect(missingSlugs('Build a bubble chart scaling bubble radius proportional to revenue. Compute std = sqrt(variance) and sqrt(count) for error bars.')).toContain('lie-factor-area-distortion');
    expect(missingSlugs('RDF ontology validation must use closed-world validation in Python.')).toContain('owl-rdf-triples-shacl-shapes');
    expect(missingSlugs('OWL ontology validation uses SHACL validation.')).not.toContain('owl-rdf-triples-shacl-shapes');
    expect(sharpenSpec('Replace the airport runway? Commercial tenants will use the west entrance.').missingCriticalTerms.some((m) => m.domain === 'ai-image-video-generation')).toBe(false);
    expect(sharpenSpec('Commercial campaign for AI talent!Non-commercial LoRA stays in a research sandbox.').antiPatternFindings.map((a) => a.slug)).not.toContain('rights-likeness-commercial-clearance');
    const printCaptions = sharpenSpec('Print brochure layout: place captions in the bottom 20% of the page.');
    expect(printCaptions.missingCriticalTerms.map((m) => m.slug)).not.toContain('composition-safe-zones-aspect-crops');
    expect(printCaptions.antiPatternFindings.map((a) => a.slug)).not.toContain('composition-safe-zones-aspect-crops');
    expect(missingSlugs('Build a 9:16 social video with subtitles.')).toContain('composition-safe-zones-aspect-crops');
    expect(missingSlugs('We will use an AI image in a paid campaign.')).toContain('rights-likeness-commercial-clearance');
    expect(sharpenSpec('WebGPU browser renderer: assume the WebGPU device is never lost during gameplay.').antiPatternFindings.map((a) => a.slug)).toContain('webgl-webgpu-browser-context-loss');
    expect(sharpenSpec('We assume the WebGPU device is never lost and we log device.lost telemetry.').antiPatternFindings.map((a) => a.slug)).toContain('webgl-webgpu-browser-context-loss');
    expect(sharpenSpec('WebGPU browser renderer: we cannot assume the WebGPU device is never lost.').antiPatternFindings.map((a) => a.slug)).not.toContain('webgl-webgpu-browser-context-loss');
    expect(sharpenSpec('Hero uses a full-screen zoom animation with a prefers-reduced-motion opacity crossfade fallback.').antiPatternFindings.map((a) => a.slug)).not.toContain('motion-accessibility-vestibular-safety');
    expect(sharpenSpec('Hero uses an auto-playing looping hero video on load with an opacity crossfade.').antiPatternFindings.map((a) => a.slug)).toContain('motion-accessibility-vestibular-safety');
    const bareMatch = sharpenSpec('Run MATCH (a)-[*]-(b) RETURN a, b.');
    expect(bareMatch.missingCriticalTerms.map((m) => m.slug)).toContain('graph-traversal-supernodes-hop-explosion');
    expect(bareMatch.antiPatternFindings.map((a) => a.slug)).toContain('graph-traversal-supernodes-hop-explosion');
    // Synonym precision: unrelated domains must not pull motion, graph-db, game-dev, or AI-video terms.
    expect(reframeRequest('Calculate corporate credit card APR and annual fee per card across cohorts').recommendedTerms.some((t) => t.domain === 'motion-visual-design')).toBe(false);
    expect(reframeRequest('How should we size and align a static SVG icon in our navbar?').recommendedTerms.map((t) => t.slug)).not.toContain('svg-path-morphing-topology');
    expect(reframeRequest('Optimize our Shopify GQL query for storefront product variants').recommendedTerms.map((t) => t.slug)).not.toContain('cypher-gql-sparql-index-free-adjacency');
    expect(reframeRequest('Legal procedure for remotion of a trustee under fiduciary breach').recommendedTerms.map((t) => t.slug)).not.toContain('procedural-programmatic-motion');
    expect(reframeRequest('The server accepted the CFO’s authority').recommendedTerms).toEqual([]);
    expect(reframeRequest('Add the character. The data sheet lists dimensions').recommendedTerms).toEqual([]);
  });
});

describe('text normalization & stemmer', () => {
  it('splits hyphens identically to spaces in stemmedSeq', () => {
    expect(stemmedSeq('make our warehouse AI-ready')).toEqual(stemmedSeq('make our warehouse ai ready'));
    expect(stemmedSeq('text-to-sql is wrong')).toEqual(stemmedSeq('text to sql is wrong'));
    expect(stemmedSeq('walk-forward validation')).toEqual(stemmedSeq('walk forward validation'));
  });

  it('protects monosyllabic -ing roots and normalizes silent-e and doubled consonants', () => {
    for (const root of ['string', 'ring', 'bring', 'spring', 'sing', 'king', 'thing', 'wing', 'swing', 'sting', 'fling', 'cling']) {
      expect(stem(root), root).toBe(root);
    }
    expect(stem('strings')).toBe('string');
    expect(stem('hallucinate')).toBe(stem('hallucinating'));
    expect(stem('hallucinate')).toBe(stem('hallucinated'));
    expect(stem('cache')).toBe(stem('caching'));
    expect(stem('cache')).toBe(stem('caches'));
    expect(stem('cache')).toBe(stem('cached'));
    expect(stem('prune')).toBe(stem('pruning'));
    expect(stem('prune')).toBe(stem('pruned'));
    expect(stem('run')).toBe(stem('running'));
    expect(stem('log')).toBe(stem('logging'));
    expect(stem('cancel')).toBe(stem('cancelled'));
    expect(stem('cancel')).toBe(stem('cancelling'));
    expect(stem('control')).toBe(stem('controlled'));
    expect(stem('control')).toBe(stem('controlling'));
    expect(stem('backfill')).toBe(stem('backfilled'));
    expect(stem('backfill')).toBe(stem('backfilling'));
    expect(stem('scroll')).toBe(stem('scrolling'));
    expect(stem('sync')).toBe(stem('synced'));
    expect(stem('sync')).toBe(stem('syncing'));
    expect(stem('dedup')).toBe('dedup');
    expect(stem('dedupe')).toBe('dedup');
    expect(stem('dedupes')).toBe('dedup');
    expect(stem('deduped')).toBe('dedup');
    expect(stem('deduping')).toBe('dedup');
    expect(reframeRequest('I controlled for sessions in the regression').recommendedTerms.map((t) => t.slug)).toContain(
      'bad-control-post-treatment',
    );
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
    expect(searchTerms('   ')).toHaveLength(1295);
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
    expect(buildPrompt([], 'build', ORIGIN)).toContain('ground_prompt');
  });

  it('emits one compact line per term for ?format=text', () => {
    const lines = termsAsText(TERMS, ORIGIN).trim().split('\n');
    expect(lines).toHaveLength(1296); // 1295 terms + header
    // v2 contract: catalog order is now domain order, so data-engineering terms come first.
    expect(lines[1]).toMatch(/^idempotency \| Idempotency \| data-engineering \| /);
    expect(lines.find((l) => l.startsWith('table-grain |'))).toMatch(/^table-grain \| Table Grain \| data-modeling-architecture \| One row per explicit entity/);
  });

  it('builds a DefinedTermSet with all 1295 DefinedTerms and a SKILL.md with name: builderlexicon', () => {
    const set = definedTermSetJsonLd(ORIGIN);
    expect(set['@type']).toBe('DefinedTermSet');
    expect(set['@id']).toBe(`${ORIGIN}/#lexicon`);
    expect(set.name).toBe('BuilderLexicon');
    expect(set.url).toBe(`${ORIGIN}/`);
    expect(set.creator).toEqual({ '@type': 'Person', name: 'Dave Kim', url: 'https://davekim.dev/' });
    expect('alternateName' in set).toBe(false);
    expect(set.hasDefinedTerm).toHaveLength(1295);
    expect(set.hasDefinedTerm.find((t: { termCode: string }) => t.termCode === 'table-grain')).toMatchObject({ '@type': 'DefinedTerm', name: 'Table Grain', url: `${ORIGIN}/terms/table-grain` });
    const skill = buildSkillMd(ORIGIN);
    expect(skill.startsWith('---\nname: builderlexicon\ndescription: ')).toBe(true);
    // v2 contract: SKILL.md is the verbatim spec §4 text with the serving origin swapped in.
    expect(skill).toContain(`claude mcp add --transport http builderlexicon ${ORIGIN}/mcp`);
    expect(skill).not.toContain('https://builderlexicon.com');
  });
});
