/**
 * Deterministic synonym & vague-symptom map (spec §5.2). Each entry maps everyday phrasing to
 * canonical slugs in priority order. Targets must exist in the §6 master catalog (the build
 * throws otherwise); targets that later batches have not authored yet are skipped at compile
 * time and reported by scripts/build-index.ts.
 */
export interface SynonymEntry {
  phrases: string[];
  slugs: string[];
}

export const SYNONYMS: readonly SynonymEntry[] = [
  // Analytics correctness
  { phrases: ['double counting', 'double count', 'double counted', 'numbers too high', 'inflated revenue', 'revenue doesnt match', 'totals dont match'], slugs: ['fanout-join', 'table-grain', 'chasm-trap'] },
  { phrases: ['duplicate rows', 'duplicates after rerun', 'rows doubled'], slugs: ['idempotency', 'qualify-deduplication', 'table-grain'] },
  { phrases: ['hallucinating sql', 'hallucinated sql', 'wrong sql', 'text to sql is wrong', 'ai analyst wrong numbers', 'chat with data'], slugs: ['semantic-layer', 'golden-queries', 'schema-linking-text-to-sql', 'metric-registry'] },
  { phrases: ['numbers dont match across dashboards', 'different numbers in different dashboards', 'conflicting metrics', 'metric definitions disagree'], slugs: ['metric-registry', 'semantic-layer', 'metric-drift-bi-sprawl'] },
  { phrases: ['ai ready warehouse', 'make our warehouse ai ready', 'ai-ready data'], slugs: ['semantic-layer', 'metric-registry', 'golden-queries', 'data-contract', 'ai-data-access-governance'] },
  { phrases: ['history changed', 'old reports changed', 'customer moved region', 'point in time attributes'], slugs: ['scd-type-2', 'bi-temporal-modeling', 'asof-join'] },
  // Aliases whose exact query a more literal title would otherwise outrank, plus aliases past a term's aka limit.
  { phrases: ['join explosion'], slugs: ['fanout-join'] },
  { phrases: ['valid from valid to'], slugs: ['scd-type-2'] },
  { phrases: ['additivity', 'non additive measure', 'snapshot measures'], slugs: ['semi-additive-facts'] },
  // Pipelines
  { phrases: ['missing late events', 'late events', 'data arrives late', 'offline sync', 'events missing from yesterday'], slugs: ['late-arriving-data', 'incremental-lookback-window', 'watermarking'] },
  { phrases: ['stale data', 'dashboard not updating', 'data is old', 'pipeline stalled'], slugs: ['freshness-sla', 'data-observability-five-pillars', 'volume-anomaly-detection'] },
  { phrases: ['reprocess history', 'rerun last year', 'fix historical data', 'replay old data'], slugs: ['backfill', 'idempotency', 'time-travel-snapshots'] },
  { phrases: ['deleted rows still showing', 'hard deletes', 'sync database to warehouse', 'replicate postgres'], slugs: ['change-data-capture', 'cdc-log-vs-query-polling', 'outbox-pattern'] },
  { phrases: ['query too slow', 'warehouse bill too high', 'full table scan', 'expensive queries'], slugs: ['partition-pruning', 'clustering-z-ordering', 'query-cost-attribution'] },
  { phrases: ['upstream schema change broke', 'column renamed upstream', 'pipeline broke after deploy', 'breaking change'], slugs: ['data-contract', 'breaking-vs-non-breaking-change', 'schema-evolution-compatibility'] },
  { phrases: ['debezium'], slugs: ['change-data-capture'] },
  { phrases: ['smape-asymmetry', 'smape', 'wmape', 'zero-division-mape', 'zero division mape'], slugs: ['mape-trap-vs-mase-wape'] },
  { phrases: ['lost-sales-imputation'], slugs: ['stockout-censored-demand'] },
  { phrases: ['offline-online-parity'], slugs: ['training-serving-skew'] },
  { phrases: ['fsm-guided-generation'], slugs: ['structured-outputs-constrained'] },
  { phrases: ['bm25-plus-dense'], slugs: ['rag-chunking-hybrid-search'] },
  { phrases: ['multi-run-consistency'], slugs: ['pass-at-k-vs-pass-power-k'] },
  { phrases: ['scratchpad-file-offload', 'subagent-clean-context'], slugs: ['context-offloading-isolation'] },
  { phrases: ['fader-hardie-clv'], slugs: ['bg-nbd-buy-til-you-die'] },
  { phrases: ['persuadables-targeting'], slugs: ['churn-propensity-vs-uplift'] },
  { phrases: ['pymc-marketing', 'robyn'], slugs: ['marketing-mix-modeling-mmm'] },
  { phrases: ['incremental-roas', 'iroas'], slugs: ['marginal-roas-vs-blended-roas'] },
  // Statistics & experimentation
  { phrases: ['only looking at active customers', 'excluding churned', 'only successful companies'], slugs: ['survivorship-bias', 'selection-bias-truncation'] },
  { phrases: ['overall rate dropped but every segment improved', 'mix shift', 'segment reversal'], slugs: ['simpsons-paradox', 'confounding-backdoor-criterion'] },
  { phrases: ['ab test', 'a/b test', 'split test', 'experiment results'], slugs: ['statistical-power-mde', 'sample-ratio-mismatch-srm', 'peeking-problem-p-hacking', 'simpsons-paradox'] },
  // Forecasting & ML
  { phrases: ['predict revenue', 'forecast revenue', 'forecast demand', 'next quarter forecast'], slugs: ['prediction-interval', 'walk-forward-validation', 'naive-seasonal-naive-baseline'] },
  { phrases: ['too good to be true accuracy', 'great backtest bad production', 'model worse in production', 'accuracy dropped after launch'], slugs: ['data-leakage', 'walk-forward-validation', 'concept-drift', 'training-serving-skew'] },
  { phrases: ['predict churn', 'churn model', 'who will cancel', 'churn prediction'], slugs: ['precision-recall-threshold', 'calibration-curve', 'data-leakage', 'cohort-retention'] },
  { phrases: ['model stopped working', 'model decay', 'drift'], slugs: ['concept-drift', 'training-serving-skew'] },
  // AI engineering & agents
  { phrases: ['reduce hallucinations', 'hallucinating', 'made up answers', 'wrong citations'], slugs: ['rag-chunking-hybrid-search', 'hallucination-faithfulness-vs-factuality', 'citation-grounding-attribution', 'eval-harness'] },
  { phrases: ['search misses exact ids', 'vector search misses', 'rag returns wrong chunks', 'retrieval is bad'], slugs: ['rag-chunking-hybrid-search', 'reciprocal-rank-fusion-rrf', 'cross-encoder-reranking'] },
  { phrases: ['agent burns tokens', 'agent ignores rules', 'agent forgets instructions', 'agent stuck in a loop', 'runaway agent'], slugs: ['agent-loop-budget', 'progressive-disclosure', 'verification-loops', 'prompt-injection-boundaries', 'context-rot'] },
  { phrases: ['context window full', 'long conversation gets worse', 'too much context'], slugs: ['context-rot', 'context-engineering-pillars', 'context-offloading-isolation'] },
  { phrases: ['agent deleted data', 'agent did something dangerous', 'safe agent', 'agent permissions'], slugs: ['deterministic-guardrails', 'least-privilege-tool-scoping', 'human-in-the-loop-approval'] },
  { phrases: ['how do we know the agent works', 'test our prompts', 'evaluate the llm', 'is the model good enough'], slugs: ['eval-harness', 'llm-as-a-judge', 'golden-dataset-eval-curation', 'error-analysis-failure-taxonomy'] },
  { phrases: ['model calls tools wrong', 'bad function arguments', 'tool call errors'], slugs: ['tool-calling-schema', 'tool-use-ergonomics-aci', 'structured-outputs-constrained'] },
  // Product, retention, marketing
  { phrases: ['users not converting', 'conversion dropped', 'checkout drop off'], slugs: ['funnel-conversion-window', 'onboarding-friction-drop-off', 'cart-abandonment-checkout-funnel'] },
  { phrases: ['are we retaining customers', 'customers leaving', 'retention dashboard', 'churn dashboard'], slugs: ['cohort-retention', 'logo-vs-net-dollar-retention', 'survivorship-bias'] },
  { phrases: ['best customers', 'segment customers', 'vip customers', 'high value customers'], slugs: ['rfm-segmentation', 'customer-heterogeneity-whale', 'clustering-kmeans-behavioral'] },
  { phrases: ['where should we spend ad budget', 'marketing roi', 'channel roi', 'which channel works'], slugs: ['adstock-diminishing-returns', 'marketing-mix-modeling-mmm', 'incrementality-geo-lift', 'marginal-roas-vs-blended-roas'] },
  // Track 2 IR symptom-ring expansions (concise everyday phrasing + acronym parity)
  { phrases: ['doubled after join', 'numbers doubled'], slugs: ['fanout-join', 'chasm-trap', 'table-grain'] },
  { phrases: ['metric disagrees', 'disagrees with finance'], slugs: ['metric-registry', 'semantic-layer', 'metric-drift-bi-sprawl'] },
  { phrases: ['calling wrong tool', 'wrong tool'], slugs: ['tool-calling-schema', 'tool-use-ergonomics-aci', 'structured-outputs-constrained'] },
  { phrases: ['great on train fails', 'train fails in prod'], slugs: ['walk-forward-validation', 'data-leakage', 'training-serving-skew', 'concept-drift'] },
  { phrases: ['accuracy degraded'], slugs: ['concept-drift', 'training-serving-skew', 'data-leakage'] },
  { phrases: ['every segment improved', 'segment improved'], slugs: ['simpsons-paradox', 'yule-simpson-aggregation-check'] },
  { phrases: ['column rename broke', 'rename broke pipeline'], slugs: ['data-contract', 'breaking-vs-non-breaking-change', 'schema-evolution-compatibility'] },
  { phrases: ['llm prompts better', 'prompts getting better'], slugs: ['eval-harness', 'llm-as-a-judge', 'golden-dataset-eval-curation'] },
  { phrases: ['only active users', 'ignoring canceled'], slugs: ['survivorship-bias', 'selection-bias-truncation'] },
  { phrases: ['hallucinates column', 'nonexistent column'], slugs: ['schema-linking-text-to-sql', 'semantic-layer', 'golden-queries'] },
  { phrases: ['repeating same tool', 'repeating tool call'], slugs: ['agent-loop-budget', 'doom-loop-repetition-detector', 'verification-loops'] },
];
