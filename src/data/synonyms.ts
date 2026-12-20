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
  // Frontend & UI engineering (symptom phrasing; literal acronyms like CWV/RSC/SWR already resolve via aka)
  { phrases: ['site feels janky', 'janky scrolling', 'scroll jank', 'dropped frames', 'ui stutters'], slugs: ['layout-thrashing-reflow', 'virtualized-list-windowing', 'spring-physics-easing-curves'] },
  { phrases: ['page loads slow', 'slow page load', 'lighthouse score', 'lcp inp cls', 'content jumps on load'], slugs: ['core-web-vitals-lcp-inp-cls', 'code-splitting-tree-shaking', 'speculative-prefetching-preloading'] },
  { phrases: ['hydration error', 'text content does not match server', 'server html mismatch'], slugs: ['hydration-selective-hydration', 'react-server-components-boundary'] },
  { phrases: ['bundle too big', 'javascript bundle too large', 'too much client javascript'], slugs: ['code-splitting-tree-shaking', 'react-server-components-boundary', 'speculative-prefetching-preloading'] },
  { phrases: ['ui feels slow', 'button feels laggy', 'ui waits for server'], slugs: ['optimistic-ui-updates', 'client-cache-stale-while-revalidate', 'core-web-vitals-lcp-inp-cls'] },
  { phrases: ['long list slow', 'rendering thousands of rows', 'infinite scroll slow'], slugs: ['virtualized-list-windowing', 'keyset-cursor-pagination'] },
  { phrases: ['impossible ui states', 'loading and error at once', 'boolean flag soup'], slugs: ['ui-state-machines'] },
  { phrases: ['stale data after mutation', 'refetch after mutation', 'server state caching'], slugs: ['client-cache-stale-while-revalidate', 'optimistic-ui-updates'] },
  { phrases: ['z-index not working', 'modal behind header'], slugs: ['stacking-context-css-containment'] },
  // Backend, APIs & architecture
  { phrases: ['double charged', 'charged twice', 'duplicate payment', 'safe retries on post'], slugs: ['api-idempotency-keys', 'idempotent-tool-call-keys', 'webhook-deduplication-window'] },
  { phrases: ['retry storm', 'backoff with jitter', 'retries make outage worse'], slugs: ['exponential-backoff-jitter', 'service-circuit-breaker-bulkhead', 'load-shedding-admission-control'] },
  { phrases: ['rate limit our api', 'throttle api clients', 'per customer api quota'], slugs: ['token-bucket-rate-limiting', 'multi-tenant-noisy-neighbor-isolation', 'load-shedding-admission-control'] },
  { phrases: ['server overloaded', 'traffic spike overload', 'falls over under load'], slugs: ['load-shedding-admission-control', 'distributed-backpressure-flow-control', 'token-bucket-rate-limiting'] },
  { phrases: ['orm too many queries', 'slow queries orm', 'graphql resolver slow'], slugs: ['n-plus-one-query-problem', 'http-db-connection-pooling'] },
  { phrases: ['too many connections', 'connection pool exhausted', 'database connection limit'], slugs: ['http-db-connection-pooling', 'connection-pool-exhaustion-elt'] },
  { phrases: ['race condition double booking', 'concurrent updates overwrite', 'two users edit same record'], slugs: ['optimistic-vs-pessimistic-locking'] },
  { phrases: ['rewrite legacy monolith', 'replace legacy system gradually', 'monolith to microservices'], slugs: ['strangler-fig-migration', 'hexagonal-ports-and-adapters'] },
  { phrases: ['migration locked table', 'alter table locks'], slugs: ['zero-downtime-schema-migration', 'expand-and-contract-migration'] },
  { phrases: ['dual write problem', 'db and queue out of sync', 'publish event after commit'], slugs: ['transactional-outbox-relay', 'dual-write-inconsistency', 'outbox-pattern'] },
  { phrases: ['verify webhook signature', 'webhook replay attack'], slugs: ['webhook-hmac-replay-protection', 'webhook-deduplication-window'] },
  // Systems design, infra & reliability
  { phrases: ['slo error budget', 'how many nines', 'uptime target', 'availability target'], slugs: ['service-slo-error-budget', 'dataset-sla-vs-slo-error-budget'] },
  { phrases: ['alert fatigue', 'paging on cpu', 'noisy pages'], slugs: ['service-slo-error-budget', 'structured-observability-unknown-unknowns', 'test-severity-warn-vs-error'] },
  { phrases: ['cant debug production', 'dashboards dont explain outage', 'observability 2.0'], slugs: ['structured-observability-unknown-unknowns', 'high-cardinality-wide-events', 'distributed-tracing-context-propagation'] },
  { phrases: ['p99 latency spikes', 'slow requests at p99', 'fan out latency'], slugs: ['tail-latency-hedged-requests', 'multi-tenant-noisy-neighbor-isolation', 'high-cardinality-wide-events'] },
  { phrases: ['cascading failure', 'one slow dependency takes everything down', 'dependency outage spreads'], slugs: ['service-circuit-breaker-bulkhead', 'cascade-failure-bulkhead', 'load-shedding-admission-control'] },
  { phrases: ['thundering herd', 'cache expiry spike', 'dogpile'], slugs: ['cache-stampede-singleflight', 'exponential-backoff-jitter'] },
  { phrases: ['one tenant slowing everyone', 'one customer hogging resources'], slugs: ['multi-tenant-noisy-neighbor-isolation', 'token-bucket-rate-limiting'] },
  { phrases: ['user doesnt see their update', 'read replica lag', 'stale read after write'], slugs: ['replication-lag-read-your-writes', 'read-after-write-consistency', 'client-cache-stale-while-revalidate'] },
  { phrases: ['risky deploy', 'roll out gradually', 'deploy broke production', 'zero downtime deploy'], slugs: ['canary-blue-green-rollout', 'graceful-shutdown-connection-draining', 'service-slo-error-budget'] },
  { phrases: ['consistency vs availability', 'network partition'], slugs: ['cap-pacelc-tradeoffs', 'raft-consensus-leader-election'] },
  { phrases: ['trace across services', 'correlate logs across services', 'request id across microservices'], slugs: ['distributed-tracing-context-propagation', 'high-cardinality-wide-events'] },
  { phrases: ['config drift', 'snowflake servers', 'clickops'], slugs: ['immutable-infrastructure-declarative-iac'] },
];
