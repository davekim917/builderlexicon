import type { DomainId, Term } from './types';

/**
 * The single typed source of truth for all 35 v1 terms. Web UI, REST API, SKILL.md,
 * Schema.org JSON-LD, the CLI and the MCP server all read from this array.
 */
export const TERMS: readonly Term[] = [
  // ───────────────────────────── Analytics Engineering ─────────────────────────────
  {
    slug: 'table-grain',
    term: 'Table Grain',
    aka: ['grain', 'row grain', 'granularity', 'level of detail', 'primary key grain'],
    domain: 'analytics-engineering',
    short: 'The exact entity one row represents — decide it before any join, sum, or uniqueness test.',
    definition:
      'Table grain is the exact entity one row represents (e.g., one row per order vs. one row per order line item). Every join, sum, and uniqueness test depends on knowing the grain first.',
    typicalValues: [
      'First line of every model YAML: `grain: one row per order_id`',
      '`unique` + `not_null` tests on the surrogate key',
      'Surrogate key via `dbt_utils.generate_surrogate_key([...grain columns])`',
    ],
    implementationNotes: [
      'Document grain in the first line of every model YAML (`grain: one row per order_id`).',
      'Enforce with a `unique` + `not_null` test on the surrogate key (`dbt_utils.generate_surrogate_key`).',
      'Aggregate child tables to the parent grain before joining; never sum a parent-level measure after joining to a finer grain.',
    ],
    antiPatterns: [
      'Joining two tables at different grains without aggregating the child table first.',
      'Omitting uniqueness tests on the stated primary key, so duplicate rows ship silently.',
      'Summing an order-level column (order_total) on an order_item-level table.',
    ],
    relatedTerms: ['fanout-join', 'semantic-layer', 'scd-type-2', 'metric-registry'],
    triggerPhrases: [
      'one row per', 'grain', 'double count', 'double counting', 'duplicate rows', 'primary key',
      'order items', 'order_items', 'line items', 'join', 'revenue', 'data model', 'dimensional model',
      'fact table', 'dbt model', 'star schema', 'unique key', 'totals don\'t match',
    ],
    companionTerms: ['fanout-join', 'metric-registry'],
    demoId: 'grain-switcher',
    demoLabel: 'Grain Switcher + Row Inspector',
    whatYouAreSeeing:
      'The same three orders stored at three different grains. Switch the grain and watch the row count and SUM(order_total) change even though the business reality did not.',
    promptRule: 'One row per explicit entity; state the grain and enforce it with unique + not_null tests on the surrogate key.',
    promptAvoid: 'joining mismatched grains without pre-aggregation.',
  },
  {
    slug: 'fanout-join',
    term: 'Fanout Join',
    aka: ['chasm trap', 'join fanout', 'row explosion', 'join multiplication', 'many-to-many inflation'],
    domain: 'analytics-engineering',
    short: 'A one-to-many join multiplies parent rows and silently inflates SUM() and COUNT().',
    definition:
      'A fanout join (or chasm trap) happens when a one-to-many join multiplies rows on the "one" side, silently inflating SUM() and COUNT() metrics.',
    typicalValues: [
      'Assert `row_count_after == row_count_before` on any LEFT JOIN meant to be 1:1',
      'Pre-aggregate the "many" side to the target grain in a CTE',
      'Symmetric aggregates / distinct-key sums in the semantic layer',
    ],
    implementationNotes: [
      'Always aggregate the "many" side to the target grain in a CTE before joining.',
      'Or use symmetric aggregates / distinct-key sums in a semantic layer (LookML, Cube, dbt Semantic Layer).',
      'Add a row-count assertion test on left joins that are meant to be 1:1.',
    ],
    antiPatterns: [
      'Writing `SELECT SUM(o.total) FROM orders o LEFT JOIN order_items i ON o.id = i.order_id`.',
      'Slapping `SELECT DISTINCT` on top of an inflated join, which hides the bug instead of fixing it.',
      'COUNT(*) after a join instead of COUNT(DISTINCT parent_id).',
    ],
    relatedTerms: ['table-grain', 'semantic-layer', 'scd-type-2', 'golden-queries'],
    triggerPhrases: [
      'join', 'joining', 'left join', 'double count', 'inflated', 'numbers too high', 'revenue',
      'order items', 'order_items', 'line items', 'shipping fee', 'distinct', 'one to many',
      'one-to-many', 'totals', 'sum', 'combine tables',
    ],
    companionTerms: ['table-grain'],
    demoId: 'fanout-simulator',
    demoLabel: 'Live SQL Fanout Simulator',
    whatYouAreSeeing:
      'Three orders with a flat $10 shipping fee joined to their items. Raise items-per-order and compare the naive join against a pre-aggregated CTE.',
    promptRule: 'Aggregate the "many" side in a CTE before joining; assert row counts stay stable across 1:1 joins.',
    promptAvoid: 'SELECT DISTINCT band-aids or naive LEFT JOIN sums.',
  },
  {
    slug: 'semantic-layer',
    term: 'Semantic Layer',
    aka: ['metrics layer', 'headless BI', 'governed metrics', 'metric store'],
    domain: 'analytics-engineering',
    short: 'Metrics, dimensions and join paths defined once so every BI tool and AI agent gets the same answer.',
    definition:
      'A semantic layer is a governed translation layer between raw warehouse tables and BI/AI tools that defines metrics, dimensions, and valid join paths once so every consumer gets the same answer.',
    typicalValues: [
      'Default filters centralized, e.g. `status != \'canceled\'`',
      'Version-controlled YAML (dbt Semantic Layer / LookML / Cube)',
      'One time spine and an allow-list of dimensions per metric',
    ],
    implementationNotes: [
      'Centralize measure SQL, default filters, time spines, and allowed dimensions in version-controlled YAML.',
      'Expose semantic tools (query_metric) — not raw `SELECT *` — to AI analysts.',
      'Route dashboards, notebooks, CSV exports and agents through the same compiled metric definitions.',
    ],
    antiPatterns: [
      'Writing ad-hoc raw SQL directly against staging tables for every question.',
      'Reinventing revenue or margin formulas differently in every chat turn.',
      'Letting each consumer apply its own refund, tax and cancellation filters.',
    ],
    relatedTerms: ['metric-registry', 'golden-queries', 'fanout-join', 'tool-calling-schema'],
    triggerPhrases: [
      'dashboard', 'dashboards', 'bi', 'self-serve', 'self serve', 'ai analyst', 'text to sql', 'text-to-sql',
      'ask questions of our data', 'chat with data', 'ai-ready', 'ai ready', 'numbers don\'t match',
      'single source of truth', 'kpi', 'kpis', 'metrics', 'looker', 'reporting', 'net revenue',
    ],
    companionTerms: ['metric-registry', 'golden-queries'],
    demoId: 'semantic-consistency',
    demoLabel: 'Multi-Consumer Consistency Toggle',
    whatYouAreSeeing:
      'Three consumers ask the same question. With the semantic layer off, each writes its own SQL; switch it on and they compile from one governed definition.',
    promptRule: 'Define each metric once (measure SQL, default filters, allowed dimensions) and query it through the semantic layer.',
    promptAvoid: 'ad-hoc raw SQL that reinvents metric formulas per question.',
  },
  {
    slug: 'metric-registry',
    term: 'Metric Registry',
    aka: ['metric catalog', 'metric dictionary', 'KPI catalog', 'metric contract'],
    domain: 'analytics-engineering',
    short: 'A versioned catalog of official metrics with owner, formula, grain and exclusions.',
    definition:
      'A metric registry is a versioned catalog of official business metrics — each with an owner, exact formula, grain, exclusion rules, and deprecation status — so humans and agents never argue over definitions.',
    typicalValues: [
      'Required fields: `name, owner, formula, grain, filters, source_model, last_verified_at`',
      'Tier-1 metrics need owner review on every change',
      'Deprecation status + replacement pointer',
    ],
    implementationNotes: [
      'Require name, owner, formula, grain, filters, source_model, and last_verified_at for every Tier-1 metric.',
      'Fail CI if a metric definition changes without an owner review.',
      'Have agents look up the registry (or state an explicit assumption) before computing any named KPI.',
    ],
    antiPatterns: [
      'Silently guessing what "active user" or "net revenue" means without checking a registry.',
      'Computing a KPI without stating which definition and exclusions were applied.',
    ],
    relatedTerms: ['semantic-layer', 'golden-queries', 'table-grain', 'logo-vs-net-dollar-retention'],
    triggerPhrases: [
      'active users', 'active user', 'definition', 'define', 'kpi', 'kpis', 'metric', 'metrics', 'gross margin',
      'churn rate', 'north star', 'what counts as', 'official number', 'dashboard', 'scorecard', 'okrs',
    ],
    companionTerms: ['semantic-layer'],
    demoId: 'definition-resolver',
    demoLabel: 'Definition Collision Resolver',
    whatYouAreSeeing:
      'Pick an ambiguous metric. Three plausible informal definitions compete until the registry contract collapses them into one owned spec.',
    promptRule: 'Resolve every named KPI against the metric registry (owner, formula, grain, exclusions) or state the assumed definition explicitly.',
    promptAvoid: 'silently guessing what "active user" or "net revenue" means.',
  },
  {
    slug: 'scd-type-2',
    term: 'Slowly Changing Dimension — SCD Type 2',
    aka: ['SCD2', 'SCD Type 2', 'type 2 dimension', 'history table', 'dbt snapshot', 'valid_from valid_to'],
    domain: 'analytics-engineering',
    short: 'Keep full attribute history with valid_from / valid_to rows so past facts join to past truth.',
    definition:
      'SCD Type 2 preserves the full history of a changing attribute (like a customer\'s pricing plan or region) by closing the old row with a valid_to timestamp and inserting a new row with valid_from.',
    typicalValues: [
      'Half-open intervals `[valid_from, valid_to)`',
      '`valid_to = \'9999-12-31\'` (or NULL) + `is_current = true` on the open row',
      '`dbt snapshot` with the timestamp strategy when `updated_at` is reliable',
    ],
    implementationNotes: [
      'Join facts with `f.event_at >= d.valid_from AND f.event_at < d.valid_to` — never on the natural key alone.',
      'Use half-open intervals with a far-future sentinel or NULL + is_current flag.',
      'Build with dbt snapshot; prefer timestamp strategy over check strategy when updated_at is trustworthy.',
    ],
    antiPatterns: [
      'Joining a fact table to an SCD2 table on customer_id alone, fanning out across every historical version.',
      'Using inclusive BETWEEN, which double-matches rows on the boundary timestamp.',
      'Overwriting attributes in place (Type 1) when history matters for revenue attribution.',
    ],
    relatedTerms: ['table-grain', 'fanout-join', 'incremental-materialization', 'data-leakage'],
    triggerPhrases: [
      'history', 'historical', 'as of', 'as-of', 'point in time', 'point-in-time', 'plan change', 'upgrade',
      'downgrade', 'snapshot', 'slowly changing', 'scd', 'track changes', 'region change', 'customer attributes',
    ],
    companionTerms: ['fanout-join'],
    demoId: 'scd-time-travel',
    demoLabel: 'Time-Travel Plan Change Simulator',
    whatYouAreSeeing:
      'Customer A upgrades from Starter ($50) to Pro ($200) on Mar 15. Pick an as-of month and compare overwrite (Type 1) with history (Type 2).',
    promptRule: 'Model changing attributes as SCD2 with half-open [valid_from, valid_to) and join facts on the interval, not the key alone.',
    promptAvoid: 'key-only joins to history tables and inclusive BETWEEN boundaries.',
  },
  {
    slug: 'incremental-materialization',
    term: 'Incremental Materialization',
    aka: ['incremental model', 'is_incremental', 'incremental load', 'MERGE upsert', 'delta load'],
    domain: 'analytics-engineering',
    short: 'Process only new or changed rows each run — with a unique_key and a lookback window.',
    definition:
      'An incremental model processes only new or recently updated rows since the last run instead of rebuilding the entire table from scratch, cutting warehouse compute and latency.',
    typicalValues: [
      'Lookback window: 2–3 days (`updated_at >= max(updated_at) - interval \'3 days\'`)',
      'Always set `unique_key`',
      'Prefer `delete+insert` / `insert_overwrite` on partitioned tables over full-table MERGE',
    ],
    implementationNotes: [
      'Pair `is_incremental()` with a unique_key, a partition/cluster filter on the target, and a lookback window.',
      'Size the lookback from measured late-arrival lag (p99), not a guess.',
      'Schedule a periodic full refresh or backfill to correct long-tail drift.',
    ],
    antiPatterns: [
      'Writing `WHERE created_at > (SELECT MAX(created_at) FROM {{ this }})` with no lookback window, dropping late updates.',
      'Forgetting unique_key, so reruns create duplicate rows.',
      'Filtering on created_at when rows are updated later (status changes, refunds).',
    ],
    relatedTerms: ['late-arriving-data', 'idempotency', 'partition-pruning', 'backfill'],
    triggerPhrases: [
      'incremental', 'is_incremental', 'merge', 'upsert', 'only new rows', 'new data only', 'speed up the model',
      'too slow', 'warehouse cost', 'compute cost', 'daily load', 'append', 'delta',
    ],
    companionTerms: ['late-arriving-data', 'idempotency'],
    demoId: 'incremental-explorer',
    demoLabel: 'Full-Refresh vs. Incremental Explorer',
    whatYouAreSeeing:
      'Rows scanned and runtime for a full refresh vs. an incremental MERGE, plus how many late updates a given lookback window catches.',
    promptRule: 'Incremental models need a unique_key, a partition filter, and a lookback window sized to p99 arrival lag.',
    promptAvoid: 'MAX(created_at) high-water marks with no lookback and no unique_key.',
  },
  {
    slug: 'golden-queries',
    term: 'Golden Queries',
    aka: ['golden dataset', 'reference queries', 'text-to-SQL regression suite', 'metric regression tests'],
    domain: 'analytics-engineering',
    short: 'Real business questions with verified SQL and expected results, run as a regression suite.',
    definition:
      'Golden queries are a curated suite of real business questions paired with verified reference SQL and expected outputs, used as an automated regression test for BI layers and AI data analysts.',
    typicalValues: [
      'Start with 20–50 real executive questions',
      'Grade on result equivalence within tolerance (e.g. 0.01%)',
      'Cover nulls, timezone boundaries, refunds, YoY comparisons',
    ],
    implementationNotes: [
      'Collect real questions with edge cases (nulls, timezone boundaries, refunds, YoY).',
      'Grade on result equivalence — row/value match within tolerance — not on SQL string similarity.',
      'Run the suite in CI on every schema, model, prompt or semantic-layer change.',
    ],
    antiPatterns: [
      'Testing a text-to-SQL system by checking whether the generated SQL parses.',
      'Grading by exact SQL string match, which fails correct rewrites and passes wrong numbers.',
    ],
    relatedTerms: ['semantic-layer', 'eval-harness', 'metric-registry', 'llm-as-a-judge'],
    triggerPhrases: [
      'text to sql', 'text-to-sql', 'ai analyst', 'chat with data', 'regression test', 'test the dashboard',
      'validate numbers', 'accuracy of sql', 'sql agent', 'trust the numbers', 'ai-ready', 'ai ready',
    ],
    companionTerms: ['eval-harness', 'semantic-layer'],
    demoId: 'golden-suite',
    demoLabel: 'AI Analyst Regression Runner',
    whatYouAreSeeing:
      'Five verified business questions. Inject a schema change and run the suite to see exactly which numbers drift and by how much.',
    promptRule: 'Gate analytics/text-to-SQL changes on a golden-query suite graded by result equivalence within tolerance.',
    promptAvoid: '"it parses" or exact-SQL-string checks as correctness tests.',
  },

  // ───────────────────────────── Data Engineering ─────────────────────────────
  {
    slug: 'idempotency',
    term: 'Idempotency',
    aka: ['idempotent pipeline', 'safe retries', 'rerunnable job', 'exactly-once effect'],
    domain: 'data-engineering',
    short: 'Running a job once or five times for the same window yields the same destination state.',
    definition:
      'An idempotent pipeline produces the exact same destination state whether a job runs once, twice, or five times for the same time window — making retries and backfills safe.',
    typicalValues: [
      '`DELETE FROM target WHERE event_date = :ds; INSERT ...` in one transaction',
      'Deterministic `MERGE` on a stable primary key',
      'Deterministic output file names per partition (overwrite, not append)',
    ],
    implementationNotes: [
      'Scope writes to an explicit logical partition and replace it atomically.',
      'Or MERGE on a stable primary key with deterministic update rules.',
      'Never depend on CURRENT_TIMESTAMP() as the partition boundary.',
    ],
    antiPatterns: [
      'Bare `INSERT INTO` scripts that append on every scheduler retry.',
      'Append-only Parquet writes with random UUID filenames.',
      'Using the wall clock instead of the logical run date to pick the partition.',
    ],
    relatedTerms: ['backfill', 'incremental-materialization', 'change-data-capture', 'late-arriving-data'],
    triggerPhrases: [
      'retry', 'retries', 'rerun', 're-run', 'duplicates', 'duplicate rows', 'pipeline', 'etl', 'elt', 'job',
      'scheduler', 'airflow', 'dagster', 'cron', 'insert into', 'append', 'load data', 'ingest', 'incremental',
    ],
    companionTerms: ['backfill'],
    demoId: 'retry-storm',
    demoLabel: 'Retry Storm Button',
    whatYouAreSeeing:
      'Mash the run button for the same day. A naive INSERT appends again on every retry; DELETE+INSERT or MERGE keeps the partition identical.',
    promptRule: 'Make every write idempotent: replace an explicit logical partition or MERGE on a stable key.',
    promptAvoid: 'bare INSERT/append writes that duplicate data on retry.',
  },
  {
    slug: 'backfill',
    term: 'Backfill',
    aka: ['historical reprocessing', 'reload history', 'catch-up run', 'replay'],
    domain: 'data-engineering',
    short: 'Reprocess historical partitions after a fix — parameterized by logical date, with capped concurrency.',
    definition:
      'A backfill reprocesses historical time partitions after fixing a bug, adding a column, or changing business logic so past data matches the new rules.',
    typicalValues: [
      'Parameterize by `logical_date` (`start_date`, `end_date`), never `NOW()`',
      'Cap concurrency at 2–4 parallel chunks',
      'Cascade refresh to downstream models in DAG order',
    ],
    implementationNotes: [
      'Every task takes the logical date range as input so any window can be replayed.',
      'Cap concurrency so the backfill does not starve live SLA jobs.',
      'Plan the downstream cascade: every dependent model must be rebuilt for the same range.',
    ],
    antiPatterns: [
      'Hardcoding `WHERE event_date = CURRENT_DATE - 1`, making historical backfills impossible without editing code.',
      'Launching a 365-partition backfill with unbounded concurrency during business hours.',
      'Backfilling one model and forgetting the downstream dependents.',
    ],
    relatedTerms: ['idempotency', 'incremental-materialization', 'partition-pruning', 'freshness-sla'],
    triggerPhrases: [
      'backfill', 'reprocess', 'historical data', 'rerun history', 'fix past data', 'restate', 'reload',
      'logic change', 'new column', 'current_date', 'yesterday', 'catch up',
    ],
    companionTerms: ['idempotency'],
    demoId: 'backfill-planner',
    demoLabel: 'Partition Range Backfill Planner',
    whatYouAreSeeing:
      'Select a date range on a 14-day partition grid, then tune workers and chunk size to see queued tasks, warehouse load, and the downstream cascade.',
    promptRule: 'Parameterize every pipeline by logical date range and cap backfill concurrency; cascade downstream rebuilds.',
    promptAvoid: 'hardcoded CURRENT_DATE - 1 filters that make history unreplayable.',
  },
  {
    slug: 'change-data-capture',
    term: 'Change Data Capture — CDC',
    aka: ['CDC', 'log-based replication', 'WAL streaming', 'binlog replication', 'Debezium'],
    domain: 'data-engineering',
    short: 'Stream inserts, updates and deletes from the database log instead of polling updated_at.',
    definition:
      'CDC streams every INSERT, UPDATE, and DELETE directly from a database\'s transaction log (WAL/binlog) instead of polling tables with heavy SELECT queries, capturing hard deletes in near real time.',
    typicalValues: [
      'Preserve `_cdc_op` (c/u/d), `_cdc_lsn`, `_cdc_ts_ms`',
      'Deduplicate by latest LSN in staging',
      'Soft-delete downstream: `is_deleted = true`',
    ],
    implementationNotes: [
      'Land raw change events with operation, log sequence number and source timestamp.',
      'Deduplicate to the latest LSN per primary key in the staging layer.',
      'Propagate deletes as soft-delete flags rather than dropping rows silently.',
    ],
    antiPatterns: [
      'Recommending `WHERE updated_at > last_run` polling for tables with hard deletes.',
      'Dropping the operation type, so deletes and updates become indistinguishable.',
    ],
    relatedTerms: ['idempotency', 'late-arriving-data', 'data-contract', 'scd-type-2'],
    triggerPhrases: [
      'replicate', 'replication', 'sync database', 'sync postgres', 'postgres', 'mysql', 'deletes', 'hard delete',
      'real time', 'real-time', 'near real time', 'streaming', 'updated_at', 'polling', 'production database',
    ],
    companionTerms: ['idempotency'],
    demoId: 'cdc-comparator',
    demoLabel: 'Polling vs. WAL Stream Comparator',
    whatYouAreSeeing:
      'Operate on a simulated OLTP table and compare what an hourly updated_at poll lands in the warehouse against a CDC log stream.',
    promptRule: 'Replicate OLTP tables with log-based CDC, keep op/LSN/ts metadata, dedupe by latest LSN and soft-delete.',
    promptAvoid: 'updated_at polling on tables that hard-delete.',
  },
  {
    slug: 'data-contract',
    term: 'Data Contract',
    aka: ['schema contract', 'model contract', 'producer-consumer contract', 'schema enforcement'],
    domain: 'data-engineering',
    short: 'A machine-enforced agreement on schema, types, nulls, enums and freshness between producer and consumers.',
    definition:
      'A data contract is an explicit, machine-enforced agreement between a data producer and downstream consumers covering schema, data types, allowed nulls/enums, and freshness SLAs.',
    typicalValues: [
      'Additive nullable fields: backward-compatible',
      'Renames / type narrowing / semantic changes: new versioned field + 30–90 day deprecation',
      'Enforced in CI via dbt model contracts, Protobuf/Avro/JSON Schema',
    ],
    implementationNotes: [
      'Enforce schemas at the boundary in CI, before data lands.',
      'Classify every change as breaking or backward-compatible and block breaking ones without a version bump.',
      'Include null-rate and enum constraints, not only column types.',
    ],
    antiPatterns: [
      'Silently casting broken upstream types with TRY_CAST / COALESCE(..., 0), masking schema breaks as fake zeros.',
      'Renaming a column in place and letting downstream models fail (or worse, return NULL) in production.',
    ],
    relatedTerms: ['freshness-sla', 'change-data-capture', 'tool-calling-schema', 'deterministic-guardrails'],
    triggerPhrases: [
      'schema change', 'schema changes', 'upstream', 'breaking change', 'contract', 'source system', 'api data',
      'columns renamed', 'type change', 'data quality', 'broke the dashboard', 'validation', 'producer',
    ],
    companionTerms: ['freshness-sla'],
    demoId: 'contract-gate',
    demoLabel: 'Breaking Change CI Gate',
    whatYouAreSeeing:
      'Toggle producer mutations and watch the contract validator classify each as breaking or backward-compatible, and which consumers it would hit.',
    promptRule: 'Enforce data contracts in CI; additive nullable changes pass, renames/type changes need a versioned field and deprecation window.',
    promptAvoid: 'TRY_CAST/COALESCE masking upstream breaks as zeros.',
  },
  {
    slug: 'freshness-sla',
    term: 'Freshness SLA & Staleness',
    aka: ['freshness check', 'staleness', 'data SLA', 'source freshness', 'data latency SLO'],
    domain: 'data-engineering',
    short: 'The maximum acceptable data age before alerting or blocking consumers — measured on event time.',
    definition:
      'A Freshness SLA defines the maximum acceptable age of data in a table before it is considered stale and triggers an alert or blocks downstream consumers.',
    typicalValues: [
      'Tier-1 operational: 15–60 min',
      'Daily executive: loaded by 07:00 local',
      'warn_after / error_after thresholds, e.g. 2h / 6h',
    ],
    implementationNotes: [
      'Measure freshness on the event timestamp (MAX(loaded_at) AND MAX(event_at)), not on job success.',
      'Add a circuit breaker so stale tables block downstream publishes and agent answers.',
      'Alert on zero-row loads; an empty run can succeed with stale data.',
    ],
    antiPatterns: [
      'Only monitoring job exit codes, missing stalls where a connector runs green while ingesting 0 rows.',
      'Letting an AI agent answer from a stale table without surfacing its age.',
    ],
    relatedTerms: ['data-contract', 'late-arriving-data', 'deterministic-guardrails', 'backfill'],
    triggerPhrases: [
      'fresh', 'freshness', 'stale', 'up to date', 'up-to-date', 'latency', 'sla', 'alert', 'alerting', 'monitoring',
      'pipeline failed', 'data is late', 'real time dashboard', 'observability',
    ],
    companionTerms: ['data-contract'],
    demoId: 'staleness-clock',
    demoLabel: 'Staleness Clock & Blast Radius',
    whatYouAreSeeing:
      'Drag the source delay past the warn and error thresholds and watch staleness propagate through the downstream DAG.',
    promptRule: 'Define warn/error freshness SLAs on event timestamps and block stale data with a circuit breaker.',
    promptAvoid: 'treating job success (exit code 0) as freshness.',
  },
  {
    slug: 'partition-pruning',
    term: 'Partition Pruning',
    aka: ['partition elimination', 'predicate pushdown', 'block pruning', 'micro-partition pruning'],
    domain: 'data-engineering',
    short: 'Filter directly on the partition column so the engine skips whole partitions — never wrap it in a function.',
    definition:
      'Partition pruning lets a query engine skip reading entire storage partitions (e.g., old dates) when a WHERE clause filters directly on the partition column, cutting scan cost and runtime by 10–100×.',
    typicalValues: [
      'Filter: `WHERE event_date >= \'2026-11-01\'` (bare column)',
      'Partitions ≥100 MB–1 GB each',
      'Transform the literal, not the column',
    ],
    implementationNotes: [
      'Never wrap the partition column in CAST, DATE_TRUNC, or CONVERT_TIMEZONE inside WHERE.',
      'Transform the literal bound instead (compute the date range in the literal).',
      'Partition by day/month only when partitions are large enough to avoid tiny-file overhead.',
    ],
    antiPatterns: [
      'Filtering with `DATE(event_ts) = \'2026-12-01\'`, disabling pruning.',
      'Using `TO_CHAR(event_date, \'YYYY-MM\') = \'2026-12\'` on BigQuery/Snowflake/Iceberg.',
    ],
    relatedTerms: ['incremental-materialization', 'backfill', 'late-arriving-data', 'idempotency'],
    triggerPhrases: [
      'slow query', 'query is slow', 'expensive query', 'cost', 'bigquery cost', 'snowflake credits', 'scan',
      'partition', 'partitioned', 'date filter', 'optimize', 'performance', 'warehouse bill',
    ],
    companionTerms: ['incremental-materialization'],
    demoId: 'block-scanner',
    demoLabel: 'Storage Block Scanner',
    whatYouAreSeeing:
      '24 monthly storage blocks. Compare a bare-column filter against one that wraps the partition column in a function.',
    promptRule: 'Filter on the bare partition column and transform the literal bound so the engine can prune.',
    promptAvoid: 'wrapping partition columns in DATE()/DATE_TRUNC()/TO_CHAR() in WHERE.',
  },
  {
    slug: 'late-arriving-data',
    term: 'Late-Arriving Data',
    aka: ['late events', 'out-of-order events', 'watermark', 'event time vs ingestion time', 'arrival lag'],
    domain: 'data-engineering',
    short: 'Events that land hours or days after they happened — size your lookback to measured p99 lag.',
    definition:
      'Late-arriving data consists of events whose real-world event_time is hours or days earlier than their ingestion_time (e.g., mobile offline syncs or delayed payment webhooks).',
    typicalValues: [
      'Lookback ≥ p99 arrival lag',
      'Web/mobile: 24–72 hours',
      'Billing/settlements: 7–14 days',
    ],
    implementationNotes: [
      'Track both event_at and ingested_at on every event.',
      'Measure p95/p99 arrival lag empirically, then set the incremental lookback ≥ p99.',
      'Reprocess the lookback window idempotently on every run.',
    ],
    antiPatterns: [
      'Filtering incremental runs on `event_at >= CURRENT_DATE - 1`, permanently dropping events that arrive 36 hours late.',
      'Using ingestion time as event time in reports.',
    ],
    relatedTerms: ['incremental-materialization', 'idempotency', 'change-data-capture', 'freshness-sla'],
    triggerPhrases: [
      'late', 'late arriving', 'late-arriving', 'delayed events', 'webhook', 'webhooks', 'mobile events', 'offline',
      'incremental', 'event time', 'out of order', 'watermark', 'events', 'tracking data', 'payments',
    ],
    companionTerms: ['incremental-materialization', 'idempotency'],
    demoId: 'watermark-simulator',
    demoLabel: 'Watermark & Lookback Simulator',
    whatYouAreSeeing:
      'Dec 1 events trickle in over four days. Widen the lookback window to capture late arrivals and watch completeness and compute cost move.',
    promptRule: 'Track event_at and ingested_at; set the incremental lookback ≥ measured p99 arrival lag.',
    promptAvoid: 'event_at >= CURRENT_DATE - 1 filters that drop late events forever.',
  },

  // ───────────────────────────── Product, Behavior & Retention ─────────────────────────────
  {
    slug: 'cohort-retention',
    term: 'Cohort Retention Curve',
    aka: ['retention curve', 'cohort analysis', 'retention triangle', 'cohort heatmap'],
    domain: 'product-retention-analytics',
    short: 'Track each signup cohort over periods to see whether retention flattens or bleeds to zero.',
    definition:
      'A cohort retention curve groups users by their signup or first-purchase period and tracks what percentage return in Period 1, 2, 3… revealing whether retention flattens (product-market fit) or decays to zero.',
    typicalValues: [
      'Retention event = the core value action, not login',
      'Anchor each user to their first qualifying period',
      'Exclude incomplete rightmost periods',
    ],
    implementationNotes: [
      'Define the exact retention event (the core value action, not just login).',
      'Anchor each user to their first qualifying cohort period.',
      'Exclude incomplete rightmost periods from trend lines.',
    ],
    antiPatterns: [
      'Plotting raw active users over time, conflating acquisition growth with retention.',
      'Including partial current-month cohorts that look like a fake cliff drop.',
    ],
    relatedTerms: ['logo-vs-net-dollar-retention', 'survivorship-bias', 'funnel-conversion-window', 'rfm-segmentation'],
    triggerPhrases: [
      'retention', 'retain', 'churn', 'churn dashboard', 'cohort', 'cohorts', 'come back', 'returning users',
      'stickiness', 'dau/mau', 'dau', 'mau', 'engagement', 'product-market fit', 'pmf', 'user growth',
    ],
    companionTerms: ['survivorship-bias'],
    demoId: 'cohort-curves',
    demoLabel: 'Cohort Heatmap & Flattening Curve',
    whatYouAreSeeing:
      'Each cohort follows the same retention curve. Blended active users can still look healthy while every cohort decays.',
    promptRule: 'Measure retention by signup cohort on the core value action and exclude incomplete periods.',
    promptAvoid: 'blended active-user trends presented as retention.',
  },
  {
    slug: 'logo-vs-net-dollar-retention',
    term: 'Logo Churn vs. Net Dollar Retention (NDR)',
    aka: ['NDR', 'NRR', 'net revenue retention', 'GDR', 'gross dollar retention', 'logo churn', 'customer churn'],
    domain: 'product-retention-analytics',
    short: 'Logo churn counts customers lost; NDR measures revenue kept after churn, contraction and expansion.',
    definition:
      'Logo churn counts the percentage of customers lost, while Net Dollar Retention (NDR) measures total revenue kept from an existing cohort after accounting for churn, contraction, and expansion.',
    typicalValues: [
      'Report Logo Retention, GDR (capped at 100%) and NDR together',
      'Fixed starting cohort: existing customers at T0',
      'Exclude new-logo revenue from T1',
    ],
    implementationNotes: [
      'Compute all three on the same fixed starting cohort.',
      'GDR = (start − churned − contraction) / start; NDR = GDR + expansion / start.',
      'Compound cohort retention over periods instead of averaging monthly rates.',
    ],
    antiPatterns: [
      'Including new-customer revenue inside the NDR numerator, inflating NDR.',
      'Averaging monthly churn rates instead of compounding cohort retention.',
      'Reporting logo churn alone for a business whose revenue is concentrated in a few accounts.',
    ],
    relatedTerms: ['cohort-retention', 'survivorship-bias', 'metric-registry', 'rfm-segmentation'],
    triggerPhrases: [
      'churn', 'churn dashboard', 'churn rate', 'cancel', 'cancels', 'cancellation', 'cancellations', 'who will cancel',
      'retention', 'ndr', 'nrr', 'net revenue retention', 'expansion', 'upsell', 'arr', 'mrr', 'saas metrics', 'subscription',
    ],
    companionTerms: ['cohort-retention', 'metric-registry'],
    demoId: 'revenue-waterfall',
    demoLabel: 'Cohort Revenue Waterfall',
    whatYouAreSeeing:
      'A $100k starting cohort. Move churn, contraction and expansion to see Logo Retention, GDR and NDR diverge.',
    promptRule: 'Report Logo Retention, GDR and NDR together on a fixed T0 cohort, excluding new-logo revenue.',
    promptAvoid: 'new-customer revenue in the NDR numerator or averaged monthly churn.',
  },
  {
    slug: 'funnel-conversion-window',
    term: 'Funnel Conversion Window',
    aka: ['conversion window', 'attribution window', 'funnel window', 'time to convert'],
    domain: 'product-retention-analytics',
    short: 'The maximum time between step 1 and step N for a user to count as converted.',
    definition:
      'A funnel conversion window sets the maximum time allowed between Step 1 (e.g., Viewed Product) and Step N (e.g., Purchased) for a user to count as converted.',
    typicalValues: [
      'Impulse checkout: ~1 hour',
      'B2B trial-to-paid: 7–14 days',
      'Exclude users who entered Step 1 after `NOW() - window`',
    ],
    implementationNotes: [
      'Match the window to the natural decision cycle of the product.',
      'Right-censor: exclude users whose window has not closed yet.',
      'State strict vs. any-order step matching explicitly.',
    ],
    antiPatterns: [
      'Unbounded `MIN(step2_at) > MIN(step1_at)` across all history, crediting a purchase months later to one visit.',
      'Including users whose window is still open, artificially depressing recent cohorts.',
    ],
    relatedTerms: ['sessionization', 'cohort-retention', 'simpsons-paradox', 'survivorship-bias'],
    triggerPhrases: [
      'funnel', 'conversion', 'conversion rate', 'checkout', 'signup flow', 'drop off', 'drop-off', 'onboarding',
      'trial to paid', 'activation', 'step', 'steps', 'purchase', 'cart',
    ],
    companionTerms: ['sessionization'],
    demoId: 'funnel-window',
    demoLabel: 'Conversion Window Slider',
    whatYouAreSeeing:
      'A four-step funnel recomputed for different conversion windows and step-ordering rules, with right-censored users excluded.',
    promptRule: 'Bound every funnel by an explicit conversion window and exclude users whose window has not closed.',
    promptAvoid: 'unbounded all-history step matching.',
  },
  {
    slug: 'rfm-segmentation',
    term: 'RFM Segmentation',
    aka: ['RFM', 'recency frequency monetary', 'customer segmentation', 'value segments'],
    domain: 'product-retention-analytics',
    short: 'Score customers on Recency, Frequency and Monetary value to separate champions from lapsing buyers.',
    definition:
      'RFM scores customers along three behavioral axes — Recency (days since last purchase), Frequency (order count), and Monetary (total spend) — to separate champions from at-risk and lapsed buyers.',
    typicalValues: [
      'Each axis scored 1–5 with `NTILE(5)`',
      'Recency inverted: fewest days = score 5',
      'Rolling 12-month window; persist segment snapshots',
    ],
    implementationNotes: [
      'Use quantile bins (NTILE) rather than raw averages to resist outliers.',
      'Invert Recency so the most recent buyers score highest.',
      'Persist historical segment snapshots to track migration between segments.',
    ],
    antiPatterns: [
      'Scoring Recency ascending, giving lapsed customers a 5 instead of a 1.',
      'Using raw averages skewed by extreme B2B/whale outliers instead of quantiles.',
    ],
    relatedTerms: ['cohort-retention', 'logo-vs-net-dollar-retention', 'survivorship-bias', 'calibration-curve'],
    triggerPhrases: [
      'segment', 'segments', 'segmentation', 'customer segments', 'best customers', 'vip', 'loyal customers',
      'at risk', 'at-risk', 'lapsed', 'win back', 'win-back', 'crm', 'email targeting', 'personalization', 'rfm',
    ],
    companionTerms: ['cohort-retention'],
    demoId: 'rfm-explorer',
    demoLabel: 'RFM Quadrant Explorer',
    whatYouAreSeeing:
      'Set a customer\'s recency, frequency and spend; the tile grid lights up their segment and the recommended action.',
    promptRule: 'Score RFM with NTILE(5) quantiles on a rolling 12-month window, Recency inverted.',
    promptAvoid: 'ascending Recency scores and outlier-skewed averages.',
  },
  {
    slug: 'sessionization',
    term: 'Sessionization',
    aka: ['sessions', 'session stitching', 'inactivity timeout', 'visit grouping'],
    domain: 'product-retention-analytics',
    short: 'Group events into visits by starting a new session after an inactivity gap (commonly 30 min).',
    definition:
      'Sessionization groups a raw stream of timestamped user events into discrete visits by starting a new session whenever the gap between consecutive events exceeds an inactivity timeout (commonly 30 minutes).',
    typicalValues: [
      'Inactivity timeout: 30 minutes',
      '`LAG(event_at) OVER (PARTITION BY user_id ORDER BY event_at)`',
      '`SUM(is_new_session) OVER (...)` → deterministic session_id',
    ],
    implementationNotes: [
      'Flag gaps > timeout as is_new_session = 1 using LAG over the user\'s ordered events.',
      'Cumulative-sum the flag to derive a deterministic session_id.',
      'Keep the timeout a named, documented parameter.',
    ],
    antiPatterns: [
      'Grouping by DATE(event_at) or DATE_TRUNC(\'hour\', event_at), splitting midnight-spanning visits.',
      'Merging unrelated morning and evening visits into one "session".',
    ],
    relatedTerms: ['funnel-conversion-window', 'cohort-retention', 'late-arriving-data', 'table-grain'],
    triggerPhrases: [
      'session', 'sessions', 'visit', 'visits', 'session length', 'time on site', 'bounce rate', 'clickstream',
      'events', 'event stream', 'web analytics', 'user behavior', 'behavior analytics', 'engagement time',
    ],
    companionTerms: ['funnel-conversion-window'],
    demoId: 'session-timeline',
    demoLabel: 'Event Timeline & Timeout Knob',
    whatYouAreSeeing:
      'Ten clicks from one user. Turn the inactivity timeout and watch session brackets merge and split.',
    promptRule: 'Sessionize with LAG gaps > a named inactivity timeout (default 30 min) and a cumulative-sum session_id.',
    promptAvoid: 'grouping events by calendar day or hour.',
  },
  {
    slug: 'survivorship-bias',
    term: 'Survivorship Bias',
    aka: ['survivor bias', 'denominator bias', 'missing churned users', 'selection bias'],
    domain: 'product-retention-analytics',
    short: 'Metrics computed only on entities that survived silently drop the ones that churned or failed.',
    definition:
      'Survivorship bias distorts metrics when your query only includes entities that "survived" (e.g., active customers or completed orders) and silently drops those that churned, failed, or canceled.',
    typicalValues: [
      'Start from the full denominator table (all signups / all accounts)',
      'LEFT JOIN to activity, never INNER JOIN',
      'Never hard-delete churned records from analytics tables',
    ],
    implementationNotes: [
      'Query from the starting denominator table (all signups, all accounts created).',
      'Use LEFT JOIN to activity tables and treat missing activity as zero.',
      'Keep churned and deleted entities in analytics models with status flags.',
    ],
    antiPatterns: [
      'INNER JOIN users to orders when asked for "average revenue per user", excluding non-converters.',
      'Computing LTV or activation only over currently active customers.',
    ],
    relatedTerms: ['cohort-retention', 'logo-vs-net-dollar-retention', 'simpsons-paradox', 'data-leakage'],
    triggerPhrases: [
      'average revenue per user', 'arpu', 'ltv', 'lifetime value', 'active customers', 'churn', 'churned',
      'activation rate', 'success rate', 'inner join', 'completed orders', 'customers who',
    ],
    companionTerms: ['cohort-retention'],
    demoId: 'ghost-cohort',
    demoLabel: 'Missing-Cohort Reveal Toggle',
    whatYouAreSeeing:
      'LTV and activation computed on surviving accounts only — then with churned and deleted accounts restored to the denominator.',
    promptRule: 'Compute per-user metrics from the full starting denominator with LEFT JOINs; never drop churned entities.',
    promptAvoid: 'INNER JOINs that silently exclude non-converters.',
  },
  {
    slug: 'simpsons-paradox',
    term: 'Simpson\'s Paradox',
    aka: ['mix shift', 'aggregation reversal', 'composition effect', 'traffic mix'],
    domain: 'product-retention-analytics',
    short: 'An aggregate trend reverses inside every segment because the segment mix shifted.',
    definition:
      'Simpson\'s Paradox occurs when a trend appears in aggregated data (e.g., overall conversion rate drops) but reverses inside every individual segment (both Desktop and Mobile conversion actually rose) due to a shift in traffic mix.',
    typicalValues: [
      'Check mix across device, channel, geo, new vs. returning',
      'Use weighted / stratified comparisons when mix shifts',
    ],
    implementationNotes: [
      'Always decompose a top-line change into rate effect vs. mix effect.',
      'Compare segment-level rates and segment shares before declaring a regression.',
      'Use stratified or re-weighted comparisons when traffic mix differs between periods or variants.',
    ],
    antiPatterns: [
      'Reporting top-line blended percentage changes without checking whether channel or device mix changed.',
      'Declaring an A/B test loser from the blended rate when every segment improved.',
    ],
    relatedTerms: ['funnel-conversion-window', 'survivorship-bias', 'concept-drift', 'cohort-retention'],
    triggerPhrases: [
      'conversion dropped', 'conversion rate', 'a/b test', 'ab test', 'experiment', 'why did it drop', 'mobile',
      'desktop', 'channel mix', 'segment', 'blended', 'overall rate', 'root cause', 'metric dropped',
    ],
    companionTerms: ['funnel-conversion-window'],
    demoId: 'mix-paradox',
    demoLabel: 'Traffic-Mix Paradox Slider',
    whatYouAreSeeing:
      'Variant B wins on Desktop and on Mobile. Shift its mobile traffic share and watch the blended rate fall anyway.',
    promptRule: 'Decompose top-line changes into rate vs. mix effects across device, channel, geo before concluding.',
    promptAvoid: 'blended percentage changes reported without a mix check.',
  },

  // ───────────────────────────── ML & Forecasting ─────────────────────────────
  {
    slug: 'data-leakage',
    term: 'Data Leakage / Lookahead Bias',
    aka: ['lookahead bias', 'target leakage', 'future leakage', 'train-test contamination', 'data-leakage-lookahead-bias'],
    domain: 'ml-forecasting',
    short: 'Future or target information sneaks into features, inflating backtests that collapse in production.',
    definition:
      'Data leakage happens when information from the future — or from the target variable itself — sneaks into training features, producing unrealistically high backtest accuracy that collapses in production.',
    typicalValues: [
      'Point-in-time joins: `feature_ts <= prediction_ts`',
      'Fit scalers/imputers/encoders inside each training fold',
      'Audit any single feature with AUC > 0.90',
    ],
    implementationNotes: [
      'Enforce strict point-in-time feature joins.',
      'Fit preprocessing inside each fold (sklearn Pipeline), never on the full dataset.',
      'Audit suspiciously predictive single features; they are usually leaks.',
    ],
    antiPatterns: [
      'Calling `StandardScaler().fit_transform(X)` before `train_test_split`.',
      'Building features with `GROUP BY customer_id` without filtering `event_date < label_date`.',
      'Including post-outcome fields (e.g. account_closed_reason) as features.',
    ],
    relatedTerms: ['walk-forward-validation', 'scd-type-2', 'calibration-curve', 'concept-drift'],
    triggerPhrases: [
      'predict', 'prediction', 'predict who will', 'model', 'machine learning', 'ml', 'train', 'training', 'features',
      'feature engineering', 'backtest', 'accuracy', 'auc', 'churn model', 'forecast', 'too good to be true', 'lookahead',
    ],
    companionTerms: ['walk-forward-validation'],
    demoId: 'leakage-sabotage',
    demoLabel: 'Leakage Sabotage Toggle',
    whatYouAreSeeing:
      'A churn model predicting on Oct 1. Switch realistic leaks on and watch backtest AUC climb while live AUC collapses.',
    promptRule: 'Use point-in-time feature joins (feature_ts <= prediction_ts) and fit all preprocessing inside each training fold.',
    promptAvoid: 'fitting scalers before the split or aggregating features past the label date.',
  },
  {
    slug: 'walk-forward-validation',
    term: 'Walk-Forward Cross-Validation',
    aka: ['rolling-origin validation', 'time series split', 'TimeSeriesSplit', 'backtesting', 'expanding window CV'],
    domain: 'ml-forecasting',
    short: 'Train only on the past, test on the next horizon, step forward — never shuffle time.',
    definition:
      'Walk-forward (rolling-origin) validation trains a time-series model only on past periods and evaluates strictly on the next future horizon, stepping forward in time instead of randomly shuffling rows.',
    typicalValues: [
      '`TimeSeriesSplit(n_splits=5, gap=...)`',
      'Gap/embargo = label maturity window (e.g. 30 days for 30-day churn labels)',
      'Report error per fold, not just the mean',
    ],
    implementationNotes: [
      'Never use random K-Fold on time-ordered data.',
      'Use an expanding (or sliding) window with an embargo gap matching label maturity.',
      'Evaluate on the same horizon the model will forecast in production.',
    ],
    antiPatterns: [
      'Defaulting to `KFold(shuffle=True)` or `train_test_split(X, y)` on forecasting and churn data.',
      'Training on December to "predict" October.',
    ],
    relatedTerms: ['data-leakage', 'prediction-interval', 'concept-drift', 'eval-harness'],
    triggerPhrases: [
      'forecast', 'forecasting', 'forecast revenue', 'forecast sales', 'next quarter', 'predict sales', 'time series',
      'time-series', 'backtest', 'cross validation', 'cross-validation', 'validate the model', 'demand planning',
    ],
    companionTerms: ['prediction-interval', 'data-leakage'],
    demoId: 'split-animator',
    demoLabel: 'K-Fold vs. Walk-Forward Animator',
    whatYouAreSeeing:
      'Twelve months of data. Random K-Fold lets future months into training; walk-forward steps the cutoff forward with a gap.',
    promptRule: 'Validate time-ordered models with walk-forward splits plus an embargo gap matching label maturity.',
    promptAvoid: 'shuffled K-Fold or random train_test_split on time series.',
  },
  {
    slug: 'precision-recall-threshold',
    term: 'Precision–Recall Tradeoff & Threshold Tuning',
    aka: ['decision threshold', 'classification threshold', 'precision recall', 'PR-AUC', 'cost-sensitive threshold'],
    domain: 'ml-forecasting',
    short: 'The best probability cutoff depends on business cost, not 0.50.',
    definition:
      'Moving a classifier\'s probability cutoff trades Precision (of the cases we flagged, how many were true?) against Recall (of all true cases, how many did we catch?) — and the optimal cutoff depends on business cost, not 0.50.',
    typicalValues: [
      'Tune the threshold on a held-out validation set with an explicit cost matrix',
      'Use PR-AUC instead of accuracy when positives are < 10%',
    ],
    implementationNotes: [
      'Write down FP cost and FN cost (e.g. offer cost vs. saved customer value) before choosing a cutoff.',
      'Sweep thresholds on validation data and pick the one maximizing expected net value.',
      'Report precision, recall and PR-AUC — not accuracy — on imbalanced classes.',
    ],
    antiPatterns: [
      'Hardcoding threshold = 0.5 and optimizing raw accuracy.',
      'Shipping a model that predicts "no churn" for everyone and boasts 95% accuracy while catching 0 churners.',
    ],
    relatedTerms: ['calibration-curve', 'data-leakage', 'eval-harness', 'logo-vs-net-dollar-retention'],
    triggerPhrases: [
      'classifier', 'classification', 'predict who will', 'who will cancel', 'who will churn', 'churn model', 'fraud',
      'lead scoring', 'propensity', 'threshold', 'accuracy', 'precision', 'recall', 'false positives', 'imbalanced',
    ],
    companionTerms: ['calibration-curve'],
    demoId: 'threshold-slider',
    demoLabel: 'Threshold & Business-Cost Slider',
    whatYouAreSeeing:
      '100 scored customers. Drag the decision threshold and watch the confusion matrix and net dollars saved move.',
    promptRule: 'Pick the decision threshold from an explicit FP/FN cost matrix on validation data; report precision, recall, PR-AUC.',
    promptAvoid: 'threshold = 0.5 and accuracy on imbalanced classes.',
  },
  {
    slug: 'calibration-curve',
    term: 'Probability Calibration',
    aka: ['calibration', 'reliability diagram', 'Platt scaling', 'isotonic regression', 'Brier score', 'ECE'],
    domain: 'ml-forecasting',
    short: 'Predicted 30% should happen ~30% of the time — ranking well is not the same as being calibrated.',
    definition:
      'A model is calibrated when its predicted probabilities match real-world frequencies — meaning events predicted at 30% actually happen roughly 30% of the time, not just rank-ordered correctly.',
    typicalValues: [
      'Platt scaling for small calibration sets; Isotonic for ≥1,000 validation rows',
      'Check Brier score and Expected Calibration Error (ECE)',
      'Calibrate on a separate split from training',
    ],
    implementationNotes: [
      'ROC-AUC does not guarantee calibration; check a reliability diagram.',
      'Calibrate whenever probabilities feed expected-value math or budget allocation.',
      'Re-calibrate after oversampling/SMOTE or class re-weighting.',
    ],
    antiPatterns: [
      'Multiplying raw predict_proba() from an oversampled or SMOTE-trained classifier by dollar values.',
      'Treating a high-AUC model\'s scores as true probabilities.',
    ],
    relatedTerms: ['precision-recall-threshold', 'prediction-interval', 'data-leakage', 'adstock-diminishing-returns'],
    triggerPhrases: [
      'probability', 'probabilities', 'likelihood', 'expected value', 'expected revenue', 'propensity score',
      'predict_proba', 'risk score', 'scoring', 'calibrate', 'calibration', 'budget allocation',
    ],
    companionTerms: ['precision-recall-threshold'],
    demoId: 'reliability-diagram',
    demoLabel: 'Reliability Diagram & Isotonic Fix',
    whatYouAreSeeing:
      'Predicted vs. observed frequency per bin. Toggle calibration and inspect a bin to see expected vs. actual revenue.',
    promptRule: 'Calibrate probabilities (Platt/Isotonic on a held-out split) before using them in expected-value math; report Brier/ECE.',
    promptAvoid: 'raw predict_proba() from resampled models multiplied by dollars.',
  },
  {
    slug: 'adstock-diminishing-returns',
    term: 'Adstock & Diminishing Returns (MMM)',
    aka: ['MMM', 'marketing mix modeling', 'adstock', 'carryover', 'Hill saturation', 'saturation curve', 'marginal ROAS'],
    domain: 'ml-forecasting',
    short: 'Ad effects carry over into later weeks and each extra dollar buys less lift.',
    definition:
      'In Marketing Mix Modeling (MMM), Adstock captures how ad impact carries over into future weeks after spend stops, while Diminishing Returns (Hill saturation) models how each extra dollar in a channel yields less incremental lift.',
    typicalValues: [
      'Geometric adstock `A_t = X_t + λ · A_{t-1}`',
      'λ: search 0.0–0.2, social 0.2–0.5, TV/brand 0.5–0.8',
      'Hill saturation `A^α / (A^α + K^α)`',
    ],
    implementationNotes: [
      'Transform spend with adstock, then saturation, before regression.',
      'Optimize budget on marginal ROAS, not average ROAS.',
      'Validate channel effects against lift tests where possible.',
    ],
    antiPatterns: [
      'Fitting a linear `sales ~ spend` regression assuming constant return per dollar and zero carryover.',
      'Recommending dumping 100% of budget into one already-saturated channel.',
    ],
    relatedTerms: ['prediction-interval', 'calibration-curve', 'simpsons-paradox', 'walk-forward-validation'],
    triggerPhrases: [
      'marketing mix', 'mmm', 'marketing spend', 'ad spend', 'budget', 'roas', 'roi', 'channel', 'channels',
      'attribution', 'tv', 'paid social', 'paid search', 'media mix', 'incrementality',
    ],
    companionTerms: ['prediction-interval'],
    demoId: 'saturation-playground',
    demoLabel: 'Spend & Saturation Playground',
    whatYouAreSeeing:
      'A single week of spend decays across later weeks (adstock), and the Hill curve shows each extra dollar buying less.',
    promptRule: 'Model media with geometric adstock + Hill saturation and allocate on marginal ROAS.',
    promptAvoid: 'linear sales ~ spend models with no carryover or saturation.',
  },
  {
    slug: 'prediction-interval',
    term: 'Prediction Interval vs. Point Forecast',
    aka: ['forecast interval', 'quantile forecast', 'P10/P50/P90', 'fan chart', 'uncertainty band', 'conformal prediction'],
    domain: 'ml-forecasting',
    short: 'A point forecast is almost always wrong; a calibrated range that widens with horizon is actionable.',
    definition:
      'A point forecast gives one single expected number (which will almost always be slightly wrong), while a prediction interval gives a calibrated range (e.g., 80% or 95% band) that widens further into the future to quantify uncertainty.',
    typicalValues: [
      'Output P10 / P50 / P90 (or 80% / 95% intervals)',
      'Quantile regression, conformal prediction, or bootstrapped residuals',
      'Backtest empirical coverage (80% band contains ~80% of actuals)',
    ],
    implementationNotes: [
      'Always return quantiles alongside the point forecast.',
      'Backtest interval coverage, not only point error.',
      'Make downstream decisions (inventory, staffing) on the quantile matching the cost tradeoff.',
    ],
    antiPatterns: [
      'Returning a single point estimate without uncertainty bounds.',
      'Confusing a narrow confidence interval of the mean with a prediction interval for future observations.',
    ],
    relatedTerms: ['walk-forward-validation', 'calibration-curve', 'adstock-diminishing-returns', 'concept-drift'],
    triggerPhrases: [
      'forecast', 'forecasting', 'forecast revenue', 'forecast sales', 'next quarter', 'projection', 'projections',
      'demand', 'inventory', 'planning', 'budget', 'how much will we', 'estimate', 'uncertainty', 'range',
    ],
    companionTerms: ['walk-forward-validation'],
    demoId: 'fan-chart',
    demoLabel: 'Forecast Fan Chart & Buffer Simulator',
    whatYouAreSeeing:
      'A demand forecast fan widening over the horizon. Compare ordering to the point forecast vs. the upper band.',
    promptRule: 'Return P10/P50/P90 (or 80/95%) prediction intervals and backtest their empirical coverage.',
    promptAvoid: 'single point forecasts or confidence-of-the-mean bands.',
  },
  {
    slug: 'concept-drift',
    term: 'Data Drift vs. Concept Drift',
    aka: ['data drift', 'covariate shift', 'concept drift', 'model drift', 'PSI', 'population stability index'],
    domain: 'ml-forecasting',
    short: 'Inputs shifting (data drift) is different from the input→outcome relationship changing (concept drift).',
    definition:
      'Data drift means the input distribution shifted (e.g., more mobile users), while Concept drift means the underlying relationship between inputs and outcomes changed (e.g., a competitor\'s price cut makes previously loyal buyers churn).',
    typicalValues: [
      'PSI < 0.1 stable · 0.1–0.25 monitor · > 0.25 significant',
      'Monitor delayed ground-truth performance and residuals',
      'Retrain on recent windows when concept drift hits',
    ],
    implementationNotes: [
      'Monitor both input distributions (PSI/KS) and realized performance once labels mature.',
      'Alert on residual drift, not only feature drift.',
      'Keep a retraining path on recent windows and compare against a champion model.',
    ],
    antiPatterns: [
      'Alerting only on input feature drift (PSI/KS) and missing silent concept drift for months.',
      'Assuming a green PSI dashboard means the model is still accurate.',
    ],
    relatedTerms: ['walk-forward-validation', 'data-leakage', 'prediction-interval', 'eval-harness'],
    triggerPhrases: [
      'drift', 'model monitoring', 'monitor the model', 'model degraded', 'accuracy dropped', 'retrain', 'retraining',
      'production model', 'mlops', 'model decay', 'distribution shift', 'psi',
    ],
    companionTerms: ['walk-forward-validation'],
    demoId: 'drift-diagnostic',
    demoLabel: 'Two-Drift Diagnostic Simulator',
    whatYouAreSeeing:
      'A scored population and its decision boundary. Switch drift modes and compare input PSI with actual accuracy.',
    promptRule: 'Monitor input drift (PSI) and realized performance/residual drift; retrain on recent windows on concept drift.',
    promptAvoid: 'input-only drift alerts that miss concept drift.',
  },

  // ───────────────────────────── Agentic Building & AI Engineering ─────────────────────────────
  {
    slug: 'eval-harness',
    term: 'Eval Harness & Pass@k',
    aka: ['evals', 'eval set', 'pass@k', 'pass^k', 'regression evals', 'agent evals'],
    domain: 'agentic-ai-engineering',
    short: 'A versioned dataset of real inputs with graded assertions — measure Pass^k, not just Pass@k.',
    definition:
      'An eval harness runs an AI system against a versioned dataset of real inputs and graded assertions; Pass@k measures the chance at least 1 of k runs succeeds, while Pass^k measures whether all k runs succeed consistently.',
    typicalValues: [
      '30–100 cases built from real failure logs',
      'Track Pass^3 or Pass^5 for autonomous agents',
      'Gate prompt/model changes in CI on eval regressions',
    ],
    implementationNotes: [
      'Build the eval set from real failures before tuning prompts.',
      'Run each case k times and report Pass^k for production reliability.',
      'Version the dataset and block merges that regress the score.',
    ],
    antiPatterns: [
      'Validating a prompt by eyeballing 2 happy-path examples ("vibe evals").',
      'Reporting Pass@k (best of k) as if it were production reliability.',
    ],
    relatedTerms: ['llm-as-a-judge', 'golden-queries', 'rag-chunking-hybrid-search', 'agent-loop-budget'],
    triggerPhrases: [
      'agent', 'ai agent', 'llm', 'prompt', 'chatbot', 'assistant', 'rag', 'evaluate', 'evaluation', 'evals', 'eval',
      'test the agent', 'quality', 'reliable', 'reliability', 'production ready', 'copilot', 'ai feature',
    ],
    companionTerms: ['llm-as-a-judge'],
    demoId: 'passk-calculator',
    demoLabel: 'Pass@k vs. Pass^k Calculator',
    whatYouAreSeeing:
      'Simulated runs for an agent with single-run success p. Pass@k rewards cherry-picking; Pass^k shows production reliability.',
    promptRule: 'Gate changes on a versioned eval set from real failures and report Pass^k reliability.',
    promptAvoid: 'vibe evals on two happy-path examples.',
  },
  {
    slug: 'rag-chunking-hybrid-search',
    term: 'Hybrid Search & Chunking (RAG)',
    aka: ['hybrid search', 'RAG', 'retrieval augmented generation', 'BM25', 'reciprocal rank fusion', 'RRF', 'chunking'],
    domain: 'agentic-ai-engineering',
    short: 'Fuse BM25 keyword and vector retrieval with structure-aware chunks so exact IDs and concepts both match.',
    definition:
      'Hybrid search combines dense semantic vector similarity with exact keyword matching (BM25) via Reciprocal Rank Fusion (RRF), paired with structure-aware chunking so retrieval catches both conceptual matches and exact IDs/acronyms.',
    typicalValues: [
      'BM25 + dense embeddings fused via RRF, k = 60',
      'Chunks of 300–600 tokens with 10–15% overlap, split on headings/paragraphs',
      'Document title + section metadata on every chunk',
    ],
    implementationNotes: [
      'Default to hybrid retrieval plus an optional reranker.',
      'Chunk by semantic structure; never split code blocks or tables mid-way.',
      'Evaluate retrieval separately (recall@k on labeled queries) from generation.',
    ],
    antiPatterns: [
      'Splitting Markdown/SQL files blindly every 500 characters, slicing code blocks and tables in half.',
      'Relying on vector-only search that misses exact SKU codes, metric names, or error IDs.',
    ],
    relatedTerms: ['eval-harness', 'context-rot', 'llm-as-a-judge', 'semantic-layer'],
    triggerPhrases: [
      'rag', 'retrieval', 'search our docs', 'knowledge base', 'chat with docs', 'chat with our docs', 'vector database',
      'vector db', 'embeddings', 'semantic search', 'chunking', 'chunks', 'documentation bot', 'support bot', 'hybrid search',
    ],
    companionTerms: ['eval-harness'],
    demoId: 'retrieval-comparator',
    demoLabel: 'Retrieval Mode Comparator',
    whatYouAreSeeing:
      'Pick a query, a retrieval mode and a chunk size; the top-3 chunks re-rank live.',
    promptRule: 'Use hybrid BM25 + vector retrieval fused with RRF (k=60) over structure-aware 300–600-token chunks with metadata.',
    promptAvoid: 'fixed-size character chunking and vector-only retrieval.',
  },
  {
    slug: 'tool-calling-schema',
    term: 'Strict Tool-Calling Schema',
    aka: ['function calling', 'tool schema', 'JSON Schema tools', 'structured outputs', 'strict mode'],
    domain: 'agentic-ai-engineering',
    short: 'Typed, enum-constrained tool arguments with additionalProperties: false so models cannot invent parameters.',
    definition:
      'A strict tool-calling schema constrains an LLM\'s function arguments with explicit JSON Schema types, enums, descriptions, and additionalProperties: false so the model cannot invent parameters or pass malformed strings.',
    typicalValues: [
      'Narrow enums over free-text strings',
      'ISO-8601 date patterns; required fields declared',
      '`additionalProperties: false`',
    ],
    implementationNotes: [
      'Keep tool descriptions action-oriented with one concrete example.',
      'Return structured, actionable validation errors so the agent self-corrects next turn.',
      'Prefer several narrow tools over one mega-tool.',
    ],
    antiPatterns: [
      'Exposing a single mega-tool taking `args: string`.',
      'Defining 25 optional untyped parameters with silent fallback defaults.',
    ],
    relatedTerms: ['deterministic-guardrails', 'agent-loop-budget', 'semantic-layer', 'data-contract'],
    triggerPhrases: [
      'tool', 'tools', 'tool calling', 'function calling', 'mcp', 'mcp server', 'api for the agent', 'agent', 'ai agent',
      'json schema', 'structured output', 'parameters', 'integrations', 'actions',
    ],
    companionTerms: ['deterministic-guardrails'],
    demoId: 'schema-validator',
    demoLabel: 'Loose vs. Strict Schema Validator',
    whatYouAreSeeing:
      'Five simulated LLM calls to a query_metric tool, validated under a loose and a strict schema.',
    promptRule: 'Give every tool a strict JSON Schema: enums, ISO dates, required fields, additionalProperties: false, actionable errors.',
    promptAvoid: 'free-text mega-tools with untyped optional params.',
  },
  {
    slug: 'context-rot',
    term: 'Context Rot & Compaction',
    aka: ['context window', 'compaction', 'context management', 'context bloat', 'long-context degradation'],
    domain: 'agentic-ai-engineering',
    short: 'Instruction-following drops as tool output fills the window; compaction keeps pinned state and decisions.',
    definition:
      'Context rot is the measurable drop in an LLM\'s instruction-following and recall as the context window fills with noisy tool outputs; compaction summarizes or prunes stale turns while preserving pinned state and decisions.',
    typicalValues: [
      'Compact proactively around 50–70% of window capacity',
      'Print counts, schemas and top-N rows — never full result sets',
      'Structured state summary: goals, constraints, verified facts, open tasks',
    ],
    implementationNotes: [
      'Trim tool outputs at the tool boundary (truncate, summarize, paginate).',
      'Keep a pinned, structured state block that survives compaction.',
      'Measure rule adherence at different context fills in your evals.',
    ],
    antiPatterns: [
      'Appending full API/SQL responses into chat history indefinitely.',
      'Assuming a "200k context window" means 200k tokens of equal reasoning quality.',
    ],
    relatedTerms: ['agent-loop-budget', 'rag-chunking-hybrid-search', 'eval-harness', 'tool-calling-schema'],
    triggerPhrases: [
      'context window', 'long conversation', 'long running agent', 'agent forgets', 'forgets instructions', 'memory',
      'tokens', 'token usage', 'large results', 'logs', 'long context', 'agent', 'ai agent',
    ],
    companionTerms: ['agent-loop-budget'],
    demoId: 'context-gauge',
    demoLabel: 'Context Fill & Recall Gauge',
    whatYouAreSeeing:
      'A context window filling with raw tool output. Toggle compaction to see how much room system rules keep.',
    promptRule: 'Trim tool outputs to counts/schemas/top-N and compact at 50–70% fill while pinning a structured state summary.',
    promptAvoid: 'dumping full API/SQL responses into context.',
  },
  {
    slug: 'llm-as-a-judge',
    term: 'LLM-as-a-Judge & Rubric Grading',
    aka: ['LLM judge', 'model-graded evals', 'rubric grading', 'auto-grader', 'AI judge'],
    domain: 'agentic-ai-engineering',
    short: 'Grade open-ended output with a binary, evidence-first rubric validated against human labels.',
    definition:
      'LLM-as-a-Judge uses a separate model prompt with an explicit binary or anchored rubric to grade open-ended outputs at scale — validated against human-labeled ground truth to prevent drift and bias.',
    typicalValues: [
      'Binary pass/fail criteria over 1–10 Likert scales',
      'Cohen\'s κ ≥ 0.7 vs. 30–50 human-labeled examples',
      'Swap A/B order on pairwise comparisons',
    ],
    implementationNotes: [
      'Require the judge to cite evidence before emitting a verdict.',
      'Calibrate the judge against human labels and re-check agreement when prompts change.',
      'Neutralize position and verbosity bias (order swaps, length-matched references).',
    ],
    antiPatterns: [
      'Asking an LLM to "rate quality from 1 to 10" with no rubric or human calibration.',
      'Rewarding long, polite, confidently wrong answers.',
    ],
    relatedTerms: ['eval-harness', 'golden-queries', 'deterministic-guardrails', 'rag-chunking-hybrid-search'],
    triggerPhrases: [
      'grade', 'grading', 'judge', 'score the answers', 'evaluate quality', 'quality score', 'llm judge', 'auto eval',
      'evaluate', 'evaluation', 'rubric', 'human review',
    ],
    companionTerms: ['eval-harness'],
    demoId: 'rubric-inspector',
    demoLabel: 'Likert vs. Binary Rubric Inspector',
    whatYouAreSeeing:
      'One confident AI answer with a subtle grain bug, graded by a vague 1–10 prompt and by an anchored binary rubric.',
    promptRule: 'Grade with binary, evidence-first rubrics validated against human labels (κ ≥ 0.7).',
    promptAvoid: 'uncalibrated 1–10 quality scores.',
  },
  {
    slug: 'deterministic-guardrails',
    term: 'Deterministic Guardrails',
    aka: ['guardrails', 'code-enforced guardrails', 'SQL AST guard', 'read-only role', 'PII redaction', 'tool-use-guardrails'],
    domain: 'agentic-ai-engineering',
    short: 'Code-enforced checks outside the LLM so safety never depends on prompt obedience.',
    definition:
      'Deterministic guardrails are code-enforced checks (SQL AST parsers, read-only roles, regex/PII redactors, schema validators) that run outside the LLM so critical safety and correctness rules never depend on prompt obedience.',
    typicalValues: [
      'Read-only database credentials',
      'Row limit (`LIMIT 1000`), query timeout 15–30s',
      'Allowed-table allowlist + PII column masking',
    ],
    implementationNotes: [
      'Enforce limits in middleware between the agent and the database/tool.',
      'Return exact reason codes when blocking so the agent can repair the call.',
      'Treat prompts as guidance, never as security boundaries.',
    ],
    antiPatterns: [
      'Putting "NEVER delete data or expose PII" in the system prompt and handing the model a read-write admin credential.',
      'Relying on the model to self-police row limits and PII.',
    ],
    relatedTerms: ['tool-calling-schema', 'agent-loop-budget', 'data-contract', 'freshness-sla'],
    triggerPhrases: [
      'guardrail', 'guardrails', 'safe', 'safety', 'security', 'pii', 'permissions', 'read only', 'read-only',
      'database access', 'run sql', 'execute sql', 'agent', 'ai agent', 'production data', 'ai-ready', 'ai ready',
    ],
    companionTerms: ['tool-calling-schema'],
    demoId: 'sql-gate',
    demoLabel: 'Prompt-Only vs. Code-Enforced SQL Gate',
    whatYouAreSeeing:
      'Four agent-generated queries passed through a prompt-only rule and through an AST guardrail with a read-only role.',
    promptRule: 'Enforce read-only roles, LIMITs, timeouts, table allowlists and PII masking in deterministic middleware.',
    promptAvoid: 'system-prompt "please don\'t" rules as the only safety boundary.',
  },
  {
    slug: 'agent-loop-budget',
    term: 'Agent Loop Budget & Circuit Breaker',
    aka: ['max steps', 'step budget', 'circuit breaker', 'retry limit', 'token budget', 'runaway loop'],
    domain: 'agentic-ai-engineering',
    short: 'Hard caps on steps, time and tokens, plus a breaker that halts on repeated identical failures.',
    definition:
      'An agent loop budget caps maximum tool calls, wall-clock time, and token spend per run, while a circuit breaker halts execution early when the agent repeats the same failing tool call.',
    typicalValues: [
      '`max_steps` 10–25',
      'Halt after 2–3 identical consecutive failures',
      'Explicit `max_wall_time_ms` and `max_tokens`',
    ],
    implementationNotes: [
      'Hash (tool, args, error) to detect repeated identical failures.',
      'On halt, return partial progress plus the exact blocker.',
      'Log budget consumption per run for cost monitoring.',
    ],
    antiPatterns: [
      'Writing `while not done:` loops with no step limit or retry-signature detection.',
      'Letting a single 403 or schema error burn an entire token budget.',
    ],
    relatedTerms: ['deterministic-guardrails', 'tool-calling-schema', 'context-rot', 'eval-harness'],
    triggerPhrases: [
      'autonomous', 'autonomous agent', 'agent loop', 'loop', 'retry', 'retries', 'cost', 'token cost', 'runaway',
      'stuck', 'infinite loop', 'agent', 'ai agent', 'multi-step', 'workflow automation',
    ],
    companionTerms: ['deterministic-guardrails'],
    demoId: 'runaway-loop',
    demoLabel: 'Runaway Loop Simulator',
    whatYouAreSeeing:
      'An agent calling an API that keeps returning 403. Compare an uncapped loop with a budgeted, circuit-broken one.',
    promptRule: 'Cap max_steps, wall time and tokens; halt after 2–3 identical failures and return partial progress + blocker.',
    promptAvoid: 'unbounded while-not-done loops without retry-signature detection.',
  },
];

const bySlug = new Map(TERMS.map((t) => [t.slug, t]));

/**
 * Alternate slugs accepted anywhere a slug is accepted (API, MCP get_term, /terms/:slug 301).
 * Canonical slugs come from the product spec.
 */
export const SLUG_ALIASES: Readonly<Record<string, string>> = {
  'data-leakage-lookahead-bias': 'data-leakage',
  'lookahead-bias': 'data-leakage',
  'hybrid-search': 'rag-chunking-hybrid-search',
  'rag-hybrid-search': 'rag-chunking-hybrid-search',
  'tool-use-guardrails': 'deterministic-guardrails',
  'guardrails': 'deterministic-guardrails',
  'scd2': 'scd-type-2',
  'cdc': 'change-data-capture',
  'ndr': 'logo-vs-net-dollar-retention',
  'mmm': 'adstock-diminishing-returns',
  'pass-at-k': 'eval-harness',
};

export function getTerm(slug: string): Term | undefined {
  return bySlug.get(slug);
}

/** Resolve a slug or alias to its canonical slug, or undefined. */
export function resolveSlug(slug: string): string | undefined {
  const s = slug.trim().toLowerCase();
  if (bySlug.has(s)) return s;
  const alias = SLUG_ALIASES[s];
  return alias && bySlug.has(alias) ? alias : undefined;
}

export function termsInDomain(domain: DomainId): Term[] {
  return TERMS.filter((t) => t.domain === domain);
}
