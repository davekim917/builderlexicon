/**
 * Curated, deterministic rule graph for `sharpen_spec`.
 *
 * A rule fires when its `when` concept is present in a draft. Each requirement it carries
 * is "covered" if any of its `coveredBy` patterns (or the term's own name/aliases) appear
 * in the draft; otherwise it is reported as missing with the risk and the constraint to add.
 * Patterns run against lower-cased draft text.
 */

export type Severity = 'critical' | 'recommended';

export interface AuditRequirement {
  slug: string;
  severity: Severity;
  /** Evidence that the draft already handles this concern. */
  coveredBy: RegExp[];
  riskIfOmitted: string;
  constraintToAdd: string;
  /** Ready-to-append acceptance criterion (Markdown checklist line without the "- [ ] "). */
  acceptanceCriterion: string;
}

export interface AuditRule {
  id: string;
  /** Human label for the detected concept, used in `triggeredBy`. */
  concept: string;
  when: RegExp[];
  requires: AuditRequirement[];
}

// Shared requirement builders so the same concern reads identically across rules.
const grain: AuditRequirement = {
  slug: 'table-grain',
  severity: 'critical',
  coveredBy: [/\bgrain\b/, /one row per/, /\bprimary key\b/, /\bunique(_| )key\b/, /\bsurrogate key\b/, /\bunique \+? ?not[_ ]null\b/],
  riskIfOmitted: 'Without a declared grain, joins and sums silently mix order-level and item-level rows; nobody can test uniqueness.',
  constraintToAdd: 'State the output grain ("one row per <entity>") and enforce it with unique + not_null tests on the surrogate key.',
  acceptanceCriterion: 'Output grain is declared ("one row per …") and a unique + not_null test on the key passes.',
};

const fanout: AuditRequirement = {
  slug: 'fanout-join',
  severity: 'critical',
  coveredBy: [/fan-?out/, /chasm trap/, /pre-?aggregat/, /aggregat\w* (the )?(child|items?|many side)[^.]* before (the )?join/, /row count(s)? (stay|remain|unchanged|before)/, /symmetric aggregate/],
  riskIfOmitted: 'A one-to-many join (e.g. orders → order_items) multiplies parent rows and inflates SUM()/COUNT() of order-level measures.',
  constraintToAdd: 'Aggregate the "many" side to the parent grain in a CTE before joining; assert row_count_after == row_count_before on 1:1 joins.',
  acceptanceCriterion: 'Child tables are pre-aggregated before joining and a row-count assertion proves the join does not fan out.',
};

const idem: AuditRequirement = {
  slug: 'idempotency',
  severity: 'critical',
  coveredBy: [/idempot/, /delete\s*\+\s*insert/, /delete[- ]then[- ]insert/, /insert[_ ]overwrite/, /\bmerge on\b/, /\bunique_key\b/, /safe (to )?re-?run/, /rerun-?safe/, /\bdedup/],
  riskIfOmitted: 'Scheduler retries and reruns append the same window again, duplicating rows and inflating totals.',
  constraintToAdd: 'Make writes idempotent: replace an explicit logical partition (DELETE+INSERT / insert_overwrite) or MERGE on a stable unique_key.',
  acceptanceCriterion: 'Running the job twice for the same window leaves row counts and totals unchanged.',
};

const late: AuditRequirement = {
  slug: 'late-arriving-data',
  severity: 'critical',
  coveredBy: [/late[- ]arriv/, /\blookback\b/, /look-back/, /\bwatermark/, /ingested_at|ingestion[_ ]time|loaded_at/, /arrival lag/, /\bp99 lag\b/],
  riskIfOmitted: 'A high-water-mark filter with no lookback permanently drops events and updates that land after the last run.',
  constraintToAdd: 'Track event_at and ingested_at and reprocess a lookback window ≥ measured p99 arrival lag (typically 2–3 days).',
  acceptanceCriterion: 'Incremental runs reprocess a lookback window sized to p99 arrival lag; a late event inserted 2 days back is captured.',
};

const backfill: AuditRequirement = {
  slug: 'backfill',
  severity: 'recommended',
  coveredBy: [/backfill/, /logical[_ ]date/, /start_date|end_date/, /date range parameter/, /\breplay/],
  riskIfOmitted: 'Logic tied to CURRENT_DATE cannot replay history after a bug fix without code edits.',
  constraintToAdd: 'Parameterize the job by logical date range (start_date, end_date) and cap backfill concurrency (2–4 chunks).',
  acceptanceCriterion: 'The job runs for any historical date range via parameters, with bounded concurrency.',
};

const freshness: AuditRequirement = {
  slug: 'freshness-sla',
  severity: 'recommended',
  coveredBy: [/\bfresh(ness)?\b/, /\bstale/, /\bsla\b/, /warn_after|error_after/, /max\(loaded_at\)|max\(event_at\)/],
  riskIfOmitted: 'A connector can run green while loading zero new rows; consumers see stale data with no alert.',
  constraintToAdd: 'Define warn/error freshness thresholds on MAX(event_at)/MAX(loaded_at) and alert on zero-row loads.',
  acceptanceCriterion: 'Freshness checks with warn/error thresholds run on event timestamps and fail on stale or zero-row loads.',
};

const walkForward: AuditRequirement = {
  slug: 'walk-forward-validation',
  severity: 'critical',
  coveredBy: [/walk-?forward/, /rolling[- ]origin/, /time ?series ?split/, /expanding window/, /\bbacktest\w* (by|on|with) (time|date)/, /out-of-time/, /temporal (split|validation)/],
  riskIfOmitted: 'Random K-Fold or train_test_split on time-ordered data trains on the future and reports fake accuracy.',
  constraintToAdd: 'Validate with walk-forward (TimeSeriesSplit) folds and an embargo gap matching the label/forecast horizon.',
  acceptanceCriterion: 'Validation uses walk-forward folds; no training row is later than its test window.',
};

const interval: AuditRequirement = {
  slug: 'prediction-interval',
  severity: 'critical',
  coveredBy: [/prediction interval/, /\bquantile/, /\bp10\b|\bp50\b|\bp90\b/, /confidence band|uncertainty|fan chart/, /\bconformal/, /\b(80|90|95)% (band|interval)/],
  riskIfOmitted: 'A single point forecast hides uncertainty; inventory and budget decisions made on it miss ~50% of the time.',
  constraintToAdd: 'Output P10/P50/P90 (or 80%/95%) prediction intervals and backtest their empirical coverage.',
  acceptanceCriterion: 'Forecast returns quantiles and the 80% interval covers 75–85% of actuals in backtest.',
};

const leakage: AuditRequirement = {
  slug: 'data-leakage',
  severity: 'critical',
  coveredBy: [/leak/, /lookahead|look-ahead/, /point[- ]in[- ]time/, /feature_ts\s*<=|as of the prediction/, /fit (the )?(scaler|preprocess\w*) (inside|within|on train)/],
  riskIfOmitted: 'Features built with future information (or scalers fit on all data) inflate backtests that collapse in production.',
  constraintToAdd: 'Use point-in-time feature joins (feature_ts <= prediction_ts) and fit all preprocessing inside each training fold.',
  acceptanceCriterion: 'Every feature is computed only from data available at prediction time; preprocessing is fit per fold.',
};

const threshold: AuditRequirement = {
  slug: 'precision-recall-threshold',
  severity: 'recommended',
  coveredBy: [/threshold/, /precision/, /\brecall\b/, /pr-?auc/, /cost matrix|false positive cost/],
  riskIfOmitted: 'A default 0.5 cutoff optimized for accuracy can catch zero positives on imbalanced data.',
  constraintToAdd: 'Choose the decision threshold from an explicit FP/FN cost matrix on validation data; report precision, recall and PR-AUC.',
  acceptanceCriterion: 'Threshold is chosen by expected business value on a validation set; precision/recall/PR-AUC are reported.',
};

const calibration: AuditRequirement = {
  slug: 'calibration-curve',
  severity: 'recommended',
  coveredBy: [/calibrat/, /brier/, /\bece\b/, /isotonic|platt/, /reliability diagram/],
  riskIfOmitted: 'Uncalibrated probabilities multiplied by dollars overstate expected value, often by several times.',
  constraintToAdd: 'Calibrate probabilities (Platt or Isotonic on a held-out split) and report Brier score / ECE before expected-value math.',
  acceptanceCriterion: 'Predicted probabilities are calibrated on a held-out split; Brier/ECE are reported.',
};

const drift: AuditRequirement = {
  slug: 'concept-drift',
  severity: 'recommended',
  coveredBy: [/drift/, /\bpsi\b/, /monitor\w* (model|performance|accuracy)/, /retrain/],
  riskIfOmitted: 'Input-only monitoring misses concept drift; accuracy can decay for months with green dashboards.',
  constraintToAdd: 'Monitor input drift (PSI) and realized performance once labels mature; define a retraining trigger.',
  acceptanceCriterion: 'Both PSI and realized model performance are monitored with alert thresholds.',
};

const hybrid: AuditRequirement = {
  slug: 'rag-chunking-hybrid-search',
  severity: 'critical',
  coveredBy: [/hybrid (search|retrieval)/, /\bbm25\b/, /reciprocal rank|\brrf\b/, /keyword (and|\+) (vector|semantic)/, /structure-aware|semantic chunk|chunk by (heading|section)/],
  riskIfOmitted: 'Vector-only retrieval over blind fixed-size chunks misses exact IDs/error codes and slices tables and code blocks.',
  constraintToAdd: 'Use hybrid BM25 + vector retrieval fused with RRF (k=60) over structure-aware 300–600-token chunks with title/section metadata.',
  acceptanceCriterion: 'Retrieval recall@5 is measured on labeled queries including exact-ID queries; chunks never split tables or code blocks.',
};

const evals: AuditRequirement = {
  slug: 'eval-harness',
  severity: 'critical',
  coveredBy: [/\bevals?\b/, /evaluation (set|suite|harness|dataset)/, /pass[@^]k|pass\^/, /test (cases|set) from (real )?(failures|logs)/, /golden (set|dataset|queries)/],
  riskIfOmitted: 'Without a versioned eval set, prompt/model changes ship on vibes and regress silently.',
  constraintToAdd: 'Build a 30–100 case eval set from real inputs/failures, run each case k times, and gate changes on Pass^k.',
  acceptanceCriterion: 'A versioned eval set runs in CI and blocks changes that lower Pass^k.',
};

const schema: AuditRequirement = {
  slug: 'tool-calling-schema',
  severity: 'critical',
  coveredBy: [/json schema/, /additionalproperties/, /\benums?\b/, /strict (tool )?schema|strict mode/, /structured output/],
  riskIfOmitted: 'Loose free-text tool arguments let the model invent parameters and pass malformed dates/metrics.',
  constraintToAdd: 'Give every tool a strict JSON Schema (enums, ISO-8601 dates, required fields, additionalProperties: false) and actionable validation errors.',
  acceptanceCriterion: 'Every tool rejects unknown or malformed arguments with a structured, actionable error.',
};

const guardrails: AuditRequirement = {
  slug: 'deterministic-guardrails',
  severity: 'critical',
  coveredBy: [/guardrail/, /read-?only (role|credential|user|access)/, /\ballow-?list/, /\bpii\b.*(mask|redact)|(mask|redact)\w*.*\bpii\b/, /\bast\b/, /row limit|limit \d+/],
  riskIfOmitted: 'Safety rules that live only in the prompt fail the first time the model ignores them — with real write access.',
  constraintToAdd: 'Enforce read-only credentials, row limits, timeouts, table allowlists and PII masking in deterministic middleware.',
  acceptanceCriterion: 'Write statements, PII columns and unbounded scans are blocked by code, with reason codes, regardless of the prompt.',
};

const loopBudget: AuditRequirement = {
  slug: 'agent-loop-budget',
  severity: 'recommended',
  coveredBy: [/max[_ ]steps|step (limit|budget|cap)/, /circuit breaker/, /retry limit|max retries/, /token budget|max[_ ]tokens/, /timeout/],
  riskIfOmitted: 'An agent stuck on a repeating 403 or schema error can burn its entire token budget.',
  constraintToAdd: 'Cap max_steps, wall time and tokens; halt after 2–3 identical failures and return partial progress + blocker.',
  acceptanceCriterion: 'A run halts with a structured diagnostic after 3 identical tool failures or max_steps.',
};

const contextRot: AuditRequirement = {
  slug: 'context-rot',
  severity: 'recommended',
  coveredBy: [/compact/, /context (window|budget|management)/, /truncat/, /top-?n rows/, /summariz\w* (tool )?output/],
  riskIfOmitted: 'Raw tool outputs accumulate in context and degrade instruction-following.',
  constraintToAdd: 'Trim tool outputs to counts/schemas/top-N rows and compact at 50–70% fill with a pinned state summary.',
  acceptanceCriterion: 'Tool outputs are truncated at the boundary and compaction preserves a structured state block.',
};

const judge: AuditRequirement = {
  slug: 'llm-as-a-judge',
  severity: 'recommended',
  coveredBy: [/rubric/, /binary (pass|criteria)/, /cohen|kappa|κ/, /human[- ]label/],
  riskIfOmitted: 'An uncalibrated 1–10 LLM grade rewards confident, verbose, wrong answers.',
  constraintToAdd: 'Grade with a binary, evidence-first rubric validated against 30–50 human labels (Cohen\'s κ ≥ 0.7).',
  acceptanceCriterion: 'The judge uses binary criteria and agrees with human labels at κ ≥ 0.7.',
};

const semantic: AuditRequirement = {
  slug: 'semantic-layer',
  severity: 'recommended',
  coveredBy: [/semantic layer|metrics layer/, /lookml|\bcube\b|metricflow/, /governed (metric|definition)/],
  riskIfOmitted: 'Each consumer re-derives metric SQL with different filters, so the same question returns different numbers.',
  constraintToAdd: 'Route metric queries through a semantic layer with centrally defined measures, filters and allowed dimensions.',
  acceptanceCriterion: 'Every dashboard/agent metric compiles from one governed definition.',
};

const registry: AuditRequirement = {
  slug: 'metric-registry',
  severity: 'recommended',
  coveredBy: [/metric (registry|catalog|definition|owner)/, /\bowner\b/, /defined as|definition of/],
  riskIfOmitted: 'Ambiguous metrics ("active user", "net revenue") get silently guessed differently by every builder and agent.',
  constraintToAdd: 'Pin each KPI to a registry entry (owner, formula, grain, exclusions) or state the assumed definition explicitly.',
  acceptanceCriterion: 'Each KPI cites its registry definition, owner and exclusions.',
};

const golden: AuditRequirement = {
  slug: 'golden-queries',
  severity: 'recommended',
  coveredBy: [/golden (quer|set|question)/, /reference (sql|answers?)/, /expected (results?|outputs?|values?)/, /result equivalence/],
  riskIfOmitted: 'Text-to-SQL that "parses" still returns wrong business numbers; nothing catches the drift.',
  constraintToAdd: 'Maintain 20–50 golden business questions with verified results and grade on result equivalence in CI.',
  acceptanceCriterion: 'A golden-query suite passes within 0.01% tolerance before release.',
};

const cohort: AuditRequirement = {
  slug: 'cohort-retention',
  severity: 'critical',
  coveredBy: [/cohort/, /retention curve/],
  riskIfOmitted: 'Blended active-user trends hide decaying retention behind acquisition growth.',
  constraintToAdd: 'Measure retention by signup cohort on the core value action and exclude incomplete periods.',
  acceptanceCriterion: 'Retention is shown per cohort with incomplete periods excluded.',
};

const ndr: AuditRequirement = {
  slug: 'logo-vs-net-dollar-retention',
  severity: 'recommended',
  coveredBy: [/\bndr\b|\bnrr\b|\bgdr\b/, /net (dollar|revenue) retention/, /gross (dollar|revenue) retention/, /logo (churn|retention)/],
  riskIfOmitted: '"Churn" is ambiguous: customer-count loss and revenue retention can move in opposite directions.',
  constraintToAdd: 'Report Logo Retention, GDR and NDR together on a fixed T0 cohort, excluding new-logo revenue.',
  acceptanceCriterion: 'Logo Retention, GDR and NDR are computed on the same fixed starting cohort.',
};

const survivorship: AuditRequirement = {
  slug: 'survivorship-bias',
  severity: 'critical',
  coveredBy: [/survivor/, /left join/, /all (signups|accounts|users) (as|in) (the )?denominator/, /include (churned|deleted|canceled)/],
  riskIfOmitted: 'Averages computed over surviving/active entities silently drop churned and non-converting ones.',
  constraintToAdd: 'Compute per-user metrics from the full starting denominator (all signups) with LEFT JOINs to activity.',
  acceptanceCriterion: 'Denominators include churned, canceled and non-converting entities.',
};

const funnelWindow: AuditRequirement = {
  slug: 'funnel-conversion-window',
  severity: 'critical',
  coveredBy: [/conversion window|within \d+ ?(min|minutes|hours?|days?)/, /right-?censor/, /window (of|length)/],
  riskIfOmitted: 'Unbounded funnels credit conversions months later to one visit and depress recent cohorts.',
  constraintToAdd: 'Bound the funnel with an explicit conversion window and exclude users whose window has not closed.',
  acceptanceCriterion: 'Funnel steps must complete within the stated window; open-window users are excluded.',
};

const simpson: AuditRequirement = {
  slug: 'simpsons-paradox',
  severity: 'recommended',
  coveredBy: [/simpson/, /mix shift|traffic mix|segment mix/, /stratif/, /by (device|channel|segment)/],
  riskIfOmitted: 'A blended rate can fall while every segment improves, purely from a traffic-mix shift.',
  constraintToAdd: 'Break top-line changes into rate vs. mix effects across device, channel and geo before concluding.',
  acceptanceCriterion: 'Results are reported per major segment alongside segment mix.',
};

const sessions: AuditRequirement = {
  slug: 'sessionization',
  severity: 'recommended',
  coveredBy: [/session(ization|ize)/, /inactivity|idle timeout|30[- ]minute/],
  riskIfOmitted: 'Grouping events by calendar day/hour splits midnight visits and merges unrelated ones.',
  constraintToAdd: 'Sessionize with LAG gaps > a named inactivity timeout (default 30 min) and a cumulative-sum session_id.',
  acceptanceCriterion: 'session_id is derived from inactivity gaps, not calendar buckets.',
};

const scd2: AuditRequirement = {
  slug: 'scd-type-2',
  severity: 'critical',
  coveredBy: [/scd ?(type )?2|scd2/, /valid_from|valid_to/, /\bsnapshot/, /as[- ]of join|point[- ]in[- ]time join/],
  riskIfOmitted: 'Overwriting changing attributes rewrites history; key-only joins to history tables fan out.',
  constraintToAdd: 'Model changing attributes as SCD2 with half-open [valid_from, valid_to) and join facts on the interval.',
  acceptanceCriterion: 'Facts join to the attribute version valid at event time; history is never overwritten.',
};

const cdc: AuditRequirement = {
  slug: 'change-data-capture',
  severity: 'critical',
  coveredBy: [/\bcdc\b|change data capture/, /\bwal\b|binlog|debezium|log-based/, /hard delete|tombstone|soft[- ]delete|is_deleted/],
  riskIfOmitted: 'updated_at polling never sees hard deletes; ghost rows stay in the warehouse forever.',
  constraintToAdd: 'Replicate with log-based CDC (op/LSN/ts metadata), dedupe by latest LSN and propagate deletes as soft-deletes.',
  acceptanceCriterion: 'A row hard-deleted in the source is flagged is_deleted in the warehouse within the SLA.',
};

const contract: AuditRequirement = {
  slug: 'data-contract',
  severity: 'recommended',
  coveredBy: [/contract/, /schema (test|check|validation|enforcement)/, /breaking change/],
  riskIfOmitted: 'Upstream renames or type changes break downstream silently or get masked as fake zeros.',
  constraintToAdd: 'Enforce a data contract (types, nulls, enums) in CI and block breaking changes without a versioned field.',
  acceptanceCriterion: 'Breaking schema changes fail CI; additive nullable fields pass.',
};

const pruning: AuditRequirement = {
  slug: 'partition-pruning',
  severity: 'recommended',
  coveredBy: [/prun/, /partition (filter|column|key)/, /cluster(ed|ing)? (by|key)/],
  riskIfOmitted: 'Wrapping the partition column in a function forces a full scan of every partition.',
  constraintToAdd: 'Filter on the bare partition column (transform the literal bound, not the column).',
  acceptanceCriterion: 'Query plans show partitions pruned for date-filtered queries.',
};

const incremental: AuditRequirement = {
  slug: 'incremental-materialization',
  severity: 'recommended',
  coveredBy: [/incremental/, /is_incremental/],
  riskIfOmitted: 'Full rebuilds of large history tables waste compute and delay freshness.',
  constraintToAdd: 'Use an incremental model with a unique_key, partition filter and lookback window.',
  acceptanceCriterion: 'Large models build incrementally with unique_key and lookback.',
};

const adstock: AuditRequirement = {
  slug: 'adstock-diminishing-returns',
  severity: 'critical',
  coveredBy: [/adstock|carry-?over/, /saturation|hill (curve|function)/, /diminishing returns/, /marginal roas/],
  riskIfOmitted: 'A linear spend→sales model assumes infinite returns and no carryover, recommending all budget to one saturated channel.',
  constraintToAdd: 'Transform spend with geometric adstock and Hill saturation; allocate on marginal ROAS.',
  acceptanceCriterion: 'Budget recommendations are based on marginal ROAS from adstocked, saturated response curves.',
};

const rfm: AuditRequirement = {
  slug: 'rfm-segmentation',
  severity: 'recommended',
  coveredBy: [/\brfm\b/, /recency/, /ntile|quintile|quantile/],
  riskIfOmitted: 'Ad-hoc segment rules on raw averages get skewed by outliers and drift over time.',
  constraintToAdd: 'Score Recency (inverted), Frequency and Monetary with NTILE(5) on a rolling 12-month window.',
  acceptanceCriterion: 'Segments derive from quantile RFM scores with Recency inverted, snapshotted over time.',
};

// Product Management, Frontend, Backend, Systems & Infra requirements
const outcomeRoadmap: AuditRequirement = {
  slug: 'outcome-vs-output-roadmap',
  severity: 'critical',
  coveredBy: [/outcome[- ]based|outcome[- ]driven|outcomes? (over|vs) outputs?/, /\b(activation|retention|revenue|conversion) outcomes?\b/, /measurable customer outcome/],
  riskIfOmitted: 'Shipping by feature count or sprint velocity turns the team into a feature factory with flat business metrics.',
  constraintToAdd: 'Tie every roadmap bet to a measurable customer or business outcome rather than feature count or story-point velocity.',
  acceptanceCriterion: 'Each roadmap item declares a target outcome metric and kill/pivot criterion instead of an output quota.',
};

const opportunityTree: AuditRequirement = {
  slug: 'opportunity-solution-tree',
  severity: 'recommended',
  coveredBy: [/opportunity[- ]solution tree/, /\bost\b.*opportunity/, /map(ped)? customer opportunities/],
  riskIfOmitted: 'Jumping straight to requested solutions hides higher-leverage customer opportunities.',
  constraintToAdd: 'Map desired outcomes to customer opportunities before committing to solutions using an Opportunity Solution Tree.',
  acceptanceCriterion: 'Target opportunities are mapped beneath the desired outcome with competing solution candidates compared.',
};

const riskiestAssumption: AuditRequirement = {
  slug: 'assumption-mapping-riskiest-test',
  severity: 'critical',
  coveredBy: [/riskiest[- ]assumption/, /assumption (mapping|test)/, /fake[- ]door|prototype test|pre[- ]build validation/],
  riskIfOmitted: 'Building a multi-month feature before testing demand or feasibility wastes quarters on invalidated assumptions.',
  constraintToAdd: 'Identify the riskiest value/usability/feasibility assumption and run a small pre-build validation test first.',
  acceptanceCriterion: 'Riskiest assumptions are listed with pass/fail pre-build experiment thresholds before engineering build.',
};

const continuousDiscovery: AuditRequirement = {
  slug: 'continuous-discovery-habits',
  severity: 'recommended',
  coveredBy: [/continuous discovery/, /weekly (customer|user) interviews?/, /product trio/],
  riskIfOmitted: 'Relying on ad-hoc sales anecdotes skews the roadmap toward the loudest requester.',
  constraintToAdd: 'Anchor feature decisions in ongoing weekly customer discovery interviews with the product trio.',
  acceptanceCriterion: 'Discovery evidence from target users (not only internal requests) supports the bet.',
};

const evalAiProductSpec: AuditRequirement = {
  slug: 'eval-driven-ai-product-spec',
  severity: 'critical',
  coveredBy: [/eval[- ]driven ai product spec/, /launch (bar|threshold|gate).*(eval|accuracy|pass)/, /golden (dataset|set).*launch/],
  riskIfOmitted: 'Non-deterministic AI features shipped without explicit quality thresholds and failure-mode budgets break user trust.',
  constraintToAdd: 'Define an eval-driven AI product spec with a golden dataset, minimum pass-rate launch bar, latency/cost bounds, and fallback UX.',
  acceptanceCriterion: 'Launch criteria specify target eval pass rates, failure taxonomy, latency/cost caps, and degraded-mode UX.',
};

const progressiveRollout: AuditRequirement = {
  slug: 'progressive-rollout-release-rings',
  severity: 'critical',
  coveredBy: [/progressive rollout|release rings?/, /canary (rollout|release|deploy)/, /feature flags?.*(1%|5%|10%|gradual)/, /1%\s*(->|→)\s*10%/],
  riskIfOmitted: 'A 100% big-bang cutover exposes every paying user to regressions simultaneously with slow rollback.',
  constraintToAdd: 'Ship behind feature flags using progressive release rings (1% -> 10% -> 50% -> 100%) with automated rollback guardrails.',
  acceptanceCriterion: 'Rollout progresses through gated rings with automated guardrail rollback triggers.',
};

const virtualizedList: AuditRequirement = {
  slug: 'virtualized-list-windowing',
  severity: 'critical',
  coveredBy: [/virtualiz(ed|ation)/, /list windowing|windowed list/, /render only visible rows/],
  riskIfOmitted: 'Mounting thousands of DOM nodes simultaneously stalls main-thread layout, scroll FPS, and INP.',
  constraintToAdd: 'Use virtualized list windowing so only visible rows plus a small overscan buffer mount in the DOM.',
  acceptanceCriterion: 'DOM node count stays bounded by viewport height regardless of total dataset size.',
};

const cwv: AuditRequirement = {
  slug: 'core-web-vitals-lcp-inp-cls',
  severity: 'recommended',
  coveredBy: [/core web vitals|\blcp\b|\binp\b|\bcls\b/, /code[- ]split/, /lazy[- ]load(ed|ing)? (chart|heavy|bundle)/],
  riskIfOmitted: 'Eagerly loading heavy client bundles and unreserved media regresses LCP, INP, and layout shift.',
  constraintToAdd: 'Code-split heavy bundles below the fold and enforce LCP, INP, and CLS budgets in CI/RUM.',
  acceptanceCriterion: 'Non-critical chunks are code-split and Core Web Vitals budgets (LCP <= 2.5s, INP <= 200ms, CLS <= 0.1) pass.',
};

const uiStateMachines: AuditRequirement = {
  slug: 'ui-state-machines',
  severity: 'critical',
  coveredBy: [/state machine/, /discriminated union/, /\bfsm\b|xstate/],
  riskIfOmitted: 'Independent boolean flags (isLoading, isError, isSuccess) create impossible UI states and race conditions.',
  constraintToAdd: 'Model async UI lifecycle as an explicit finite state machine or discriminated union with legal transitions.',
  acceptanceCriterion: 'Impossible flag combinations are unrepresentable at compile time via a state machine or tagged union.',
};

const ariaKeyboard: AuditRequirement = {
  slug: 'aria-landmarks-keyboard-roving',
  severity: 'critical',
  coveredBy: [/aria (landmarks?|roles?|attributes?)/, /roving tabindex/, /semantic (button|html|elements?)/, /keyboard (navigation|trapping|focus)/],
  riskIfOmitted: 'Clickable divs and missing ARIA landmarks lock out keyboard and screen-reader users.',
  constraintToAdd: 'Use native semantic controls, ARIA landmarks/roles, and roving tabindex or dialog focus trapping.',
  acceptanceCriterion: 'All interactive flows operate fully via keyboard with valid ARIA roles and screen-reader announcements.',
};

const accessibleFocus: AuditRequirement = {
  slug: 'reduced-motion-accessible-focus',
  severity: 'critical',
  coveredBy: [/focus[- ]visible|visible (keyboard )?focus rings?/, /prefers-reduced-motion/],
  riskIfOmitted: 'Removing focus outlines (`outline: none`) and ignoring reduced-motion preferences breaks keyboard accessibility.',
  constraintToAdd: 'Preserve high-contrast `:focus-visible` rings and respect `prefers-reduced-motion`.',
  acceptanceCriterion: 'Keyboard tabbing displays visible focus indicators and animations honor `prefers-reduced-motion`.',
};

const layoutThrashing: AuditRequirement = {
  slug: 'layout-thrashing-reflow',
  severity: 'critical',
  coveredBy: [/batch (dom )?(reads?|writes?)/, /separate (layout )?reads? (from|and) writes?/, /requestanimationframe|transform\/opacity|css transform/],
  riskIfOmitted: 'Interleaving DOM layout reads (`offsetHeight`) and writes inside scroll loops forces synchronous reflow per element.',
  constraintToAdd: 'Batch DOM reads before writes inside `requestAnimationFrame`, or animate compositor-only `transform`/`opacity`.',
  acceptanceCriterion: 'Zero forced synchronous layouts inside scroll or animation frames in profiler traces.',
};

const apiIdempotency: AuditRequirement = {
  slug: 'api-idempotency-keys',
  severity: 'critical',
  coveredBy: [/idempotency[- ]key/, /unique constraint.*replay|response replay/, /deduplication key/],
  riskIfOmitted: 'Network timeouts and client retries on mutating POST endpoints double-charge customers or duplicate orders.',
  constraintToAdd: 'Require a client-generated `Idempotency-Key` persisted in a unique transaction record that replays the original response on retry.',
  acceptanceCriterion: 'Replaying the same POST request with the same Idempotency-Key executes once and returns the stored response.',
};

const nPlusOne: AuditRequirement = {
  slug: 'n-plus-one-query-problem',
  severity: 'critical',
  coveredBy: [/dataloader|eager load|batch(ed)? (fetch|load|query)|join fetch/, /where \w+ = any\(/],
  riskIfOmitted: 'Lazy-loading associations inside loops or GraphQL resolvers issues N+1 round-trips and collapses latency under load.',
  constraintToAdd: 'Batch child lookups via DataLoader, SQL JOIN, or `WHERE id = ANY(...)` eager loading and assert bounded query count.',
  acceptanceCriterion: 'Query count stays O(1) per request regardless of list size in automated tests.',
};

const cursorPagination: AuditRequirement = {
  slug: 'keyset-cursor-pagination',
  severity: 'critical',
  coveredBy: [/keyset|cursor[- ]based|cursor pagination/, /seek method|opaque cursor/],
  riskIfOmitted: 'Deep `OFFSET` pagination scans and discards O(N) rows and skips or duplicates items under concurrent writes.',
  constraintToAdd: 'Use keyset (cursor) pagination over an indexed `(created_at, id)` tie-breaker instead of `OFFSET`.',
  acceptanceCriterion: 'Paginated endpoints accept an opaque cursor and execute indexed range scans with no `OFFSET`.',
};

const transactionalOutbox: AuditRequirement = {
  slug: 'transactional-outbox-relay',
  severity: 'critical',
  coveredBy: [/outbox/, /same (postgres |db |database )?transaction.*event/, /cdc relay/],
  riskIfOmitted: 'Dual-writing to a database and a message broker loses or orphans events whenever one side fails.',
  constraintToAdd: 'Write state changes and the outbox event in the same database transaction and relay asynchronously with idempotent consumers.',
  acceptanceCriterion: 'Events are persisted atomically with domain rows in an outbox table; no direct broker publish inside the request path.',
};

const zeroDowntimeMigration: AuditRequirement = {
  slug: 'zero-downtime-schema-migration',
  severity: 'critical',
  coveredBy: [/expand[- ]and[- ]contract/, /zero[- ]downtime (schema )?migration/, /dual[- ]write.*backfill.*drop|lock_timeout/],
  riskIfOmitted: 'Destructive in-place `ALTER TABLE` renames or drops take ACCESS EXCLUSIVE locks and break running app versions.',
  constraintToAdd: 'Use expand-and-contract migrations (add nullable column, dual-write, backfill, switch reads, drop later) with explicit `lock_timeout`.',
  acceptanceCriterion: 'Migration runs backward-compatibly with old and new app versions without blocking production writes.',
};

const webhookHmac: AuditRequirement = {
  slug: 'webhook-hmac-replay-protection',
  severity: 'critical',
  coveredBy: [/\bhmac\b|signature verification/, /verify.*signature/, /replay (timestamp|window|protection)/],
  riskIfOmitted: 'Accepting unverified webhook bodies allows forged events and replay attacks.',
  constraintToAdd: 'Verify webhook HMAC signatures over the raw body with constant-time comparison and enforce a replay timestamp window plus event-ID deduplication.',
  acceptanceCriterion: 'Invalid signatures, stale timestamps (>5 min), and replayed event IDs are rejected before processing.',
};

const rateLimiting: AuditRequirement = {
  slug: 'token-bucket-rate-limiting',
  severity: 'critical',
  coveredBy: [/token bucket|leaky bucket|sliding window rate/, /rate limit(ing|er)?/, /429.*retry-after/],
  riskIfOmitted: 'Unthrottled public endpoints allow burst traffic or abusive clients to exhaust shared backend capacity.',
  constraintToAdd: 'Enforce per-tenant token-bucket rate limits returning `429 Too Many Requests` with `Retry-After` headers.',
  acceptanceCriterion: 'Excess requests receive 429 with Retry-After while well-behaved tenants stay unaffected.',
};

const loadShedding: AuditRequirement = {
  slug: 'load-shedding-admission-control',
  severity: 'recommended',
  coveredBy: [/load shed(ding)?/, /admission control|concurrency limit/, /priority queue.*shed/],
  riskIfOmitted: 'Without admission control, queues grow unbounded under overload until every request times out.',
  constraintToAdd: 'Cap in-flight concurrency and shed low-priority traffic early before saturation collapses p99 latency.',
  acceptanceCriterion: 'Under synthetic overload, critical endpoints preserve p99 SLO while excess traffic sheds cleanly.',
};

const dbConnectionPool: AuditRequirement = {
  slug: 'http-db-connection-pooling',
  severity: 'critical',
  coveredBy: [/connection pool(ing|er)?|pgbouncer|rds proxy/, /max_connections/],
  riskIfOmitted: 'Serverless bursts opening direct TCP database connections exhaust `max_connections` and cause cascading outages.',
  constraintToAdd: 'Route serverless/app traffic through a transaction-mode connection pooler (e.g. PgBouncer/RDS Proxy) with bounded pool size and timeouts.',
  acceptanceCriterion: 'Active DB connections remain bounded under concurrency spikes via pooled transactions.',
};

const backoffJitter: AuditRequirement = {
  slug: 'exponential-backoff-jitter',
  severity: 'critical',
  coveredBy: [/exponential backoff.*jitter|full jitter/, /retry budget/],
  riskIfOmitted: 'Immediate fixed-interval retries synchronize across clients and amplify partial slowdowns into retry storms.',
  constraintToAdd: 'Use capped exponential backoff with full jitter and a per-client retry budget.',
  acceptanceCriterion: 'Retries apply jittered exponential delays and stop once the retry budget is exhausted.',
};

const circuitBreaker: AuditRequirement = {
  slug: 'service-circuit-breaker-bulkhead',
  severity: 'critical',
  coveredBy: [/circuit breaker/, /bulkhead/],
  riskIfOmitted: 'A degraded downstream dependency ties up caller threads/pools and cascades failure across services.',
  constraintToAdd: 'Wrap downstream calls in a circuit breaker with bulkhead pool isolation and fast-fail fallback.',
  acceptanceCriterion: 'Injected downstream timeouts trip the circuit breaker without starving unrelated endpoints.',
};

const serviceSlo: AuditRequirement = {
  slug: 'service-slo-error-budget',
  severity: 'critical',
  coveredBy: [/\bslo\b.*error budget|availability slo/, /burn[- ]rate alert/],
  riskIfOmitted: 'Paging on raw CPU or host metrics creates alert fatigue while missing actual user-facing availability impact.',
  constraintToAdd: 'Define user-facing availability/latency SLOs and page on multi-window error-budget burn rate instead of raw CPU.',
  acceptanceCriterion: 'Alerts trigger on SLO burn-rate thresholds tied to user-visible errors or latency.',
};

const cacheStampede: AuditRequirement = {
  slug: 'cache-stampede-singleflight',
  severity: 'critical',
  coveredBy: [/singleflight|request coalesc(ing|e)/, /jittered ttl|probabilistic early expiration/, /prevent(s|ing)? cache stampede/],
  riskIfOmitted: 'When a hot key expires, thousands of concurrent misses slam the origin database simultaneously.',
  constraintToAdd: 'Coalesce concurrent cache misses with singleflight locking and add TTL jitter (or stale-while-revalidate).',
  acceptanceCriterion: 'Simultaneous misses on an expired hot key issue a single origin query.',
};

const readYourWrites: AuditRequirement = {
  slug: 'replication-lag-read-your-writes',
  severity: 'critical',
  coveredBy: [/read[- ]your[- ]writes/, /route (post[- ]write )?reads to (the )?primary/, /\blsn\b.*(gating|barrier|watermark)/],
  riskIfOmitted: 'Reading from an async replica right after a primary write serves stale state to the user who just saved it.',
  constraintToAdd: 'Enforce read-your-writes consistency by routing post-write user reads to the primary or gating on replica LSN.',
  acceptanceCriterion: 'Users immediately see their own committed updates even under elevated replica lag.',
};

const gracefulShutdown: AuditRequirement = {
  slug: 'graceful-shutdown-connection-draining',
  severity: 'critical',
  coveredBy: [/graceful shutdown|connection draining/, /readiness[- ]probe removal|drain(ing)? in-flight/],
  riskIfOmitted: 'Terminating immediately on SIGTERM drops active requests and causes 502 errors during every deploy.',
  constraintToAdd: 'On SIGTERM, fail readiness probes first, wait for load-balancer deregistration, and drain in-flight requests before exit.',
  acceptanceCriterion: 'Rolling deploys drop zero in-flight HTTP requests under load tests.',
};

const noisyNeighbor: AuditRequirement = {
  slug: 'multi-tenant-noisy-neighbor-isolation',
  severity: 'critical',
  coveredBy: [/per[- ]tenant (concurrency )?quotas?/, /fair scheduling|isolated worker pools?/, /tenant isolation/],
  riskIfOmitted: 'One bursty tenant in a shared unbounded queue starves latency and throughput for every other customer.',
  constraintToAdd: 'Isolate tenants with per-tenant concurrency quotas, fair-share queuing, or dedicated worker pools.',
  acceptanceCriterion: 'A single tenant load spike cannot increase p99 latency for other tenants past SLO.',
};

export const AUDIT_RULES: readonly AuditRule[] = [
  {
    id: 'join-without-grain',
    concept: 'joins across tables',
    when: [/\bjoin(s|ed|ing)?\b/, /\border_items\b|\bline items?\b|\border items\b/, /\bcombin\w* (the )?tables\b/],
    requires: [grain, fanout],
  },
  {
    id: 'aggregate-measures',
    concept: 'revenue / summed measures',
    when: [/\brevenue\b/, /\bsum\(/, /\btotals?\b/, /\bgmv\b|\baov\b/],
    requires: [grain, registry],
  },
  {
    id: 'incremental-load',
    concept: 'incremental processing',
    when: [/\bincremental\w*\b/, /is_incremental/, /\bupsert\b/, /\bonly (the )?new (rows|records|data)\b/, /high[- ]water ?mark/, /\bmerge into\b/],
    requires: [idem, late, incremental],
  },
  {
    id: 'pipeline-writes',
    concept: 'scheduled pipeline / job',
    when: [/\bpipelines?\b/, /\betl\b|\belt\b/, /\bingest\w*/, /\bairflow\b|\bdagster\b|\bprefect\b|\bcron\b/, /\bscheduled? (job|run)s?\b/, /\binsert into\b/, /\bdaily (job|load|run)\b/],
    requires: [idem, backfill, freshness],
  },
  {
    id: 'relative-date-filter',
    concept: 'CURRENT_DATE-relative filters',
    when: [/current_date\s*-\s*\d|now\(\)|current_timestamp|getdate\(\)/, /\byesterday\b/],
    requires: [backfill, late, pruning],
  },
  {
    id: 'source-replication',
    concept: 'replicating an operational database',
    when: [/\breplicat\w*/, /\bsync\w* (from|our|the) (postgres|mysql|production|prod|app) /, /\b(postgres|mysql|oltp) (to|into) (the )?(warehouse|snowflake|bigquery|redshift|databricks)/, /\bupdated_at\b/],
    requires: [cdc, contract, idem],
  },
  {
    id: 'upstream-schema',
    concept: 'upstream sources / schema changes',
    when: [/\bupstream\b/, /\bschema changes?\b/, /\bsource (system|table)s?\b/, /\bthird[- ]party (api|data)\b/],
    requires: [contract, freshness],
  },
  {
    id: 'changing-attributes',
    concept: 'changing attributes / history',
    when: [/\bas[- ]of\b/, /\bhistor(y|ical) (of|plan|attribute|region)/, /\bplan (change|upgrade|downgrade)s?\b/, /\bpoint[- ]in[- ]time\b/, /\bdimension (table|history)\b/],
    requires: [scd2],
  },
  {
    id: 'large-scans',
    concept: 'large date-partitioned scans',
    when: [/\bpartition(ed)?\b/, /\bbillions? of rows\b|\bhuge table\b|\blarge table\b/, /\bquery cost\b|\bscan cost\b|\bwarehouse (cost|bill|credits)\b/],
    requires: [pruning],
  },
  {
    id: 'forecasting',
    concept: 'forecasting',
    when: [/\bforecast\w*/, /\bpredict\w* (next|future|demand|sales|revenue)/, /\btime[- ]series\b/, /\bnext (quarter|month|week|year)'?s?\s+(demand|sales|revenue|orders?|volume|traffic|spend|budget|numbers?)\b/, /\bprojection/],
    requires: [walkForward, interval, leakage],
  },
  {
    id: 'predictive-model',
    concept: 'predictive / ML model',
    when: [/\bclassifier\b|\bclassification\b/, /\bchurn (model|prediction|score)/, /\bpredict (who|which|whether)\b/, /\bpropensity\b/, /\btrain(ing)? (a |the )?model\b/, /\bmachine learning\b|\bml model\b/, /\bxgboost\b|\blightgbm\b|\brandom forest\b|\blogistic regression\b|\bsklearn\b/],
    requires: [leakage, walkForward, threshold, calibration],
  },
  {
    id: 'model-in-production',
    concept: 'model running in production',
    when: [/\b(deploy|ship|serve|production)\w* (the |a |our )?model\b/, /\bmodel (in|to) production\b/, /\bscore (daily|weekly|nightly)\b/, /\bmlops\b/],
    requires: [drift],
  },
  {
    id: 'probability-dollars',
    concept: 'probabilities used in expected-value math',
    when: [/\bexpected (value|revenue|profit)\b/, /\bpredict_proba\b/, /\bprobabilit(y|ies) (times|×|\*|multiplied)/, /\bbudget allocation\b/],
    requires: [calibration],
  },
  {
    id: 'marketing-mix',
    concept: 'marketing spend / channel ROI',
    when: [/\bmarketing mix\b|\bmmm\b/, /\b(ad|media|marketing) spend\b/, /\broas\b/, /\bchannel (budget|allocation|roi)\b/, /\bspend (by|per|across) channel\b/],
    requires: [adstock, interval],
  },
  {
    id: 'rag',
    concept: 'retrieval-augmented generation',
    when: [/\brag\b/, /\bretriev\w*/, /\bvector (db|database|store|search)\b/, /\bembeddings?\b/, /\bknowledge base\b/, /\bchunk\w*/, /\bchat with (our |the )?(docs|documents|pdfs)\b/],
    requires: [hybrid, evals, guardrails],
  },
  {
    id: 'agent-tools',
    concept: 'AI agent with tools',
    when: [/\bagents?\b|\bagentic\b/, /\btool[- ]?(call|use|calling)\w*/, /\bfunction calling\b/, /\bmcp\b/],
    requires: [evals, schema, guardrails, loopBudget],
  },
  {
    id: 'agent-database-access',
    concept: 'LLM executing SQL / database access',
    when: [/\btext[- ]to[- ]sql\b/, /\b(llm|agent|ai|model) (writes|runs|executes|generates|queries)\w* (sql|queries|the database)/, /\bai analyst\b/, /\bchat with (our |the )?(data|warehouse|database)\b/],
    requires: [guardrails, semantic, golden],
  },
  {
    id: 'long-running-agent',
    concept: 'long-running agent context',
    when: [/\blong[- ]running\b/, /\bmulti[- ]step\b/, /\b(logs|query results|api responses) (in|into) (the )?(context|prompt)\b/, /\bcontext window\b/],
    requires: [contextRot, loopBudget],
  },
  {
    id: 'llm-grading',
    concept: 'LLM-graded quality',
    when: [/\bllm[- ]as[- ]a[- ]judge\b/, /\b(llm|gpt|claude|model) (to )?(grade|score|judge|rate)s?\b/, /\bauto[- ]?(grade|eval)\w*/, /\brate (it |them |answers )?(from )?1[- ]?(to|-)[- ]?10\b/],
    requires: [judge, evals],
  },
  {
    id: 'kpi-dashboard',
    concept: 'KPI dashboards / metric definitions',
    when: [/\bdashboards?\b/, /\bkpis?\b/, /\bactive users?\b/, /\bnet revenue\b|\bgross margin\b/, /\bscorecard\b/],
    requires: [registry, semantic],
  },
  {
    id: 'churn-retention',
    concept: 'churn / retention analysis',
    when: [/\bchurn\w*/, /\bretention\b/, /\bcancel\w*/, /\brenewals?\b/],
    requires: [cohort, ndr, survivorship],
  },
  {
    id: 'per-user-averages',
    concept: 'per-user averages / LTV',
    when: [/\bper (user|customer|account)\b/, /\barpu\b|\bltv\b|\blifetime value\b/, /\binner join\b/, /\bactive customers\b/],
    requires: [survivorship],
  },
  {
    id: 'funnel',
    concept: 'funnels / conversion',
    when: [/\bfunnels?\b/, /\bconversion rates?\b/, /\bcheckout\b/, /\bdrop[- ]?off\b/],
    requires: [funnelWindow, simpson],
  },
  {
    id: 'experiments',
    concept: 'A/B tests / metric changes',
    when: [/\ba\/b\b|\bab test\b|\bexperiment\w*/, /\bvariant\b/, /\b(conversion|metric) (dropped|fell|declined)\b/],
    requires: [simpson],
  },
  {
    id: 'clickstream',
    concept: 'clickstream / event analytics',
    when: [/\bsessions?\b/, /\bclickstream\b|\bpage ?views?\b/, /\bbounce rate\b/, /\btime on site\b/],
    requires: [sessions, late],
  },
  {
    id: 'segmentation',
    concept: 'customer segmentation',
    when: [/\bsegment(s|ation)?\b/, /\bbest customers\b|\bvip\b/, /\bat[- ]risk customers\b/, /\bwin[- ]?back\b/],
    requires: [rfm],
  },
  // Product Management & Data Products
  {
    id: 'pm-roadmap',
    concept: 'product roadmap / delivery metrics',
    when: [/\bproduct roadmap\b/, /\b(roadmap|prd)\b.*\b(features?|velocity|story points?|outcomes?)\b/, /\bsprint velocity\b/, /\bstory points?\b/, /\boutput counts?\b/],
    requires: [outcomeRoadmap, opportunityTree],
  },
  {
    id: 'pm-discovery',
    concept: 'feature discovery / demand validation',
    when: [/\bfeature prd\b/, /\bvalidate demand\b/, /\bsales reps? requested\b/, /\bproduct discovery\b/, /\bdiscovery (plan|spec)\b/],
    requires: [riskiestAssumption, continuousDiscovery],
  },
  {
    id: 'pm-ai-product',
    concept: 'AI product specification',
    when: [/\bai (product|feature) spec\b/, /\bllm (support|copilot|assistant|feature)\b/, /\brequirements? for (an? )?(llm|ai)\b/],
    requires: [evalAiProductSpec, evals],
  },
  {
    id: 'pm-rollout',
    concept: 'production feature rollout',
    when: [/\blaunch plan\b/, /\bbig[- ]bang (release|launch|rollout|cutover)\b/, /\bcut ?over\b.*\b(customers?|users?|billing)\b/, /\brelease rings?\b/],
    requires: [progressiveRollout],
  },
  // Frontend & UI Engineering
  {
    id: 'fe-large-list-perf',
    concept: 'large DOM list rendering',
    when: [/\b(thousands?|\d+,\d{3})\b.*\b(rows?|items?)\b.*\b(dom|table|list|div)\b/, /\brender all \d[\d,]*\b.*\b(rows?|items?|nodes?)\b/],
    requires: [virtualizedList],
  },
  {
    id: 'fe-bundle-cwv',
    concept: 'frontend bundle & Core Web Vitals',
    when: [/\binitial page load\b/, /\bcore web vitals\b|\blcp\b.*\binp\b/, /\b(react|frontend|ui) dashboard\b.*\b(load|bundle|chart libraries)\b/],
    requires: [cwv],
  },
  {
    id: 'fe-async-ui-state',
    concept: 'async frontend component state',
    when: [/\b(react|frontend|ui)\b.*\b(form|component)\b.*\bstate\b/, /\bisloading\b/, /\bboolean flag soup\b/, /\b(react|ui|component|form)\b.*\bboolean flags?\b/],
    requires: [uiStateMachines],
  },
  {
    id: 'fe-interactive-a11y',
    concept: 'interactive UI accessibility & focus',
    when: [/\b(modal|dialog|dropdown|popover|combobox)\b.*\b(ui|component|div|focus|aria|keyboard)\b/, /\bclickable div\b/, /\boutline:\s*none\b/],
    requires: [ariaKeyboard, accessibleFocus],
  },
  {
    id: 'fe-scroll-animation',
    concept: 'scroll / DOM animation loop',
    when: [/\bscroll (event|listener)\b/, /\boffsetheight\b|\bgetboundingclientrect\b/, /\bfrontend animation\b/],
    requires: [layoutThrashing],
  },
  // Backend, APIs & Application Architecture
  {
    id: 'be-payment-mutations',
    concept: 'mutating payment / order POST API',
    when: [/\bpost \/v\d+\/(charges?|payments?|orders?|transfers?)\b/, /\bpayments? (rest )?api\b/, /\bdebits? (the )?(customer|card)\b/],
    requires: [apiIdempotency],
  },
  {
    id: 'be-orm-resolvers',
    concept: 'ORM / GraphQL relational queries',
    when: [/\borm\b/, /\bgraphql\b/, /\blazy load(ing)?\b/, /\bfor loop query\b/],
    requires: [nPlusOne],
  },
  {
    id: 'be-api-pagination',
    concept: 'API pagination over large tables',
    when: [/\bpaginat(ed|ion)\b/, /\blimit \d+\s+offset\b/, /\boffset pagination\b/],
    requires: [cursorPagination],
  },
  {
    id: 'be-dual-write',
    concept: 'database + message broker publish',
    when: [/\bkafka\.send\b/, /\bdual[- ]writ\w*\b/, /\b(postgres|db|database)\b.*\b(kafka|sqs|rabbitmq|outbox)\b/],
    requires: [transactionalOutbox],
  },
  {
    id: 'be-schema-migration',
    concept: 'production database schema migration',
    when: [/\balter table\b/, /\b(database|schema) migration\b/, /\brename column\b/],
    requires: [zeroDowntimeMigration],
  },
  {
    id: 'be-webhooks',
    concept: 'inbound webhook endpoint',
    when: [/\bwebhook (endpoint|handler|spec)\b/, /\bpost \/webhooks\b/, /\bstripe webhook\b/],
    requires: [webhookHmac],
  },
  {
    id: 'be-public-api-limits',
    concept: 'public / partner API traffic protection',
    when: [/\bpublic (rest )?api\b/, /\bexternal partners?\b/, /\bunlimited request rate\b/, /\b(api|endpoint|server)\b.*\brate limit(ing|er)?\b/],
    requires: [rateLimiting, loadShedding],
  },
  {
    id: 'be-serverless-db',
    concept: 'serverless database connections',
    when: [/\b(serverless|lambda)\b.*\b(postgres|mysql|database|db)\b/, /\bdirect tcp connection\b/],
    requires: [dbConnectionPool],
  },
  // Systems Design, Distributed Infra & Reliability
  {
    id: 'sys-service-retries',
    concept: 'downstream service retries & resilience',
    when: [/\b(microservice|downstream|rpc|http client)\b.*\b(retr(y|ies)|calls?|service)\b/, /\bfixed[- ]interval retr(y|ies)\b/],
    requires: [backoffJitter, circuitBreaker],
  },
  {
    id: 'sys-sre-alerting',
    concept: 'production SRE alerting & SLOs',
    when: [/\b(sre|production) alerting\b/, /\bpage (the )?on[- ]call\b/, /\bavailability slo\b/, /\berror budget\b/],
    requires: [serviceSlo],
  },
  {
    id: 'sys-caching-layer',
    concept: 'distributed cache expiry / miss handling',
    when: [/\bcaching layer\b/, /\b(redis|memcached)\b.*\b(cache|ttl|miss|expir\w*|stampede)\b/, /\bcache (miss|ttl|stampede)\b/],
    requires: [cacheStampede],
  },
  {
    id: 'sys-read-replicas',
    concept: 'primary write + async read replica',
    when: [/\bread replica\b/, /\basync (read )?replica\b/],
    requires: [readYourWrites],
  },
  {
    id: 'sys-k8s-shutdown',
    concept: 'container shutdown / SIGTERM handling',
    when: [/\bsigterm\b/, /\bkubernetes deployment\b/, /\bgraceful shutdown\b/],
    requires: [gracefulShutdown],
  },
  {
    id: 'sys-multi-tenant',
    concept: 'multi-tenant shared queues / isolation',
    when: [/\bmulti[- ]tenant\b.*\b(queue|worker|job|quota|isolat\w*|shared|traffic|rate)\b/, /\benterprise and free[- ]tier\b/, /\bnoisy neighbor\b/],
    requires: [noisyNeighbor],
  },
];

// ───────────────────────────── Anti-pattern signatures ─────────────────────────────

export interface AntiPatternSignature {
  slug: string;
  /** Runs against lower-cased draft text, one clause at a time (negated clauses are skipped). */
  pattern: RegExp;
  risk: string;
  fix: string;
  /** The signature itself contains negation words (e.g. a prompt saying "never …"), so skip the negation filter. */
  ignoreNegation?: boolean;
  /** When set, at least one of these AUDIT_RULES IDs must be detected for this signature to fire. */
  requiresAnyRule?: readonly string[];
}

/**
 * Concrete textual signatures of the anti-patterns agents produce, used by `sharpen_spec`. A
 * signature only fires in a sentence that does not negate it ("never use SELECT DISTINCT").
 */
export const ANTI_PATTERN_SIGNATURES: readonly AntiPatternSignature[] = [
  { slug: 'fanout-join', pattern: /select distinct\b/, risk: 'SELECT DISTINCT over a join usually hides a fanout instead of fixing it; sums stay inflated.', fix: 'Pre-aggregate the many side to the parent grain before joining and assert stable row counts.' },
  { slug: 'fanout-join', pattern: /sum\([^)]*(total|amount|revenue|fee)[^)]*\)[^.]*\bjoin\b[^.]*\b(items?|line_items|order_items)\b/, risk: 'Summing a parent-level measure after joining to item rows multiplies it per item.', fix: 'Aggregate items in a CTE first, or sum the measure at its own grain.' },
  { slug: 'incremental-materialization', pattern: /max\((created|updated|event)_at\)/, risk: 'A bare high-water mark drops rows that arrive or update after the last run.', fix: 'Add a lookback window sized to measured arrival lag and merge on a unique_key.' },
  { slug: 'backfill', pattern: /current_date\s*-\s*1|current_date\(\)\s*-|date_sub\(current_date/, risk: 'Logic pinned to CURRENT_DATE cannot replay history.', fix: 'Parameterize by logical date range (start_date, end_date).' },
  { slug: 'idempotency', pattern: /\binsert into\b|\bappend(s|ing)? (rows|to)\b|mode\s*=\s*['"]?append/, risk: 'Appending on every run duplicates rows when the scheduler retries.', fix: 'Replace the logical partition (DELETE+INSERT / insert_overwrite) or MERGE on a stable key.' },
  { slug: 'change-data-capture', pattern: /updated_at\s*>\s*(last_run|:last|\{\{|\$)/, risk: 'Polling on updated_at never sees hard deletes.', fix: 'Use log-based CDC with operation type (c/u/d) or soft deletes.' },
  { slug: 'partition-pruning', pattern: /where\s+(date|to_char|date_trunc|cast)\s*\(\s*\w*(event|created|order)_?(ts|at|date)/, risk: 'Wrapping the partition column in a function disables pruning and forces a full scan.', fix: 'Filter on the bare partition column with a sargable range.' },
  { slug: 'data-leakage', pattern: /fit_transform\([^)]*\)[^.]*train_test_split|train_test_split\([^)]*shuffle\s*=\s*true/, risk: 'Fitting on all rows or shuffling time-ordered data leaks future information into training.', fix: 'Split by time first and fit preprocessing on the training fold only.' },
  {
    slug: 'walk-forward-validation',
    pattern: /\bkfold\b|k-fold|shuffle\s*=\s*true|\brandom(ly)? split\b(?![^.]*\b(control|treatment|variant|arm|bucket|experiment|a\/b)\b)/,
    requiresAnyRule: ['forecasting', 'predictive-model'],
    risk: 'Random folds on time-ordered data train on the future.',
    fix: 'Use rolling-origin (walk-forward) validation.',
  },
  { slug: 'precision-recall-threshold', pattern: /threshold (of |at |= ?)?0?\.5\b|0\.5 (cutoff|threshold)|optimi[sz]e (for )?accuracy/, risk: 'A 0.5 cutoff or accuracy objective ignores error costs and class imbalance.', fix: 'Pick the threshold that maximizes expected value from FP/FN costs.' },
  { slug: 'prediction-interval', pattern: /\b(single|point) (number|estimate|forecast)\b/, risk: 'A point forecast with no interval hides how wrong it can be.', fix: 'Return calibrated prediction intervals that widen with horizon.' },
  { slug: 'eval-harness', pattern: /\b(eyeball|spot[- ]check|vibe check|manually check a few|looks good)\b/, risk: 'Eyeballing a few outputs is not an eval; regressions ship silently.', fix: 'Run a versioned eval set with graded assertions and k samples per case.' },
  { slug: 'llm-as-a-judge', pattern: /(rate|score|grade)[^.]*\b(1|one) (to|-) ?(5|10|ten|five)\b/, risk: 'Unanchored 1–5 or 1–10 scores drift and reward length.', fix: 'Use binary, criterion-level rubrics validated against human labels.' },
  { slug: 'deterministic-guardrails', pattern: /(system prompt|prompt) (says|tells|instructs|will tell)[^.]*\b(never|don't|do not|must not)\b|admin (credential|role|key)|read-?write (role|credential|access)/, risk: 'Safety rules that live only in the prompt, or broad credentials, fail the first time the model is confused or manipulated.', fix: 'Enforce rules in code outside the model: read-only roles, SQL AST checks, validators.', ignoreNegation: true },
  { slug: 'agent-loop-budget', pattern: /while\s*\(?\s*(true|not\s+done|!\s*done)|retry until (it )?succeeds|loop until (done|success)|keep retrying/, risk: 'Unbounded loops burn tokens on repeated identical failures.', fix: 'Cap steps, time and tokens; halt after 2–3 identical failures and escalate.' },
  { slug: 'tool-calling-schema', pattern: /args?\s*:\s*string|free[- ]form (arguments|args)|single (generic|mega) tool/, risk: 'Untyped tool arguments let the model invent parameters or pass malformed values.', fix: 'Define strict JSON Schema per tool with enums and additionalProperties: false.' },
  { slug: 'context-rot', pattern: /(append|keep|store) (the )?(full|entire|raw) (tool|api|sql) (output|response|result)s?|full (chat|conversation) history/, risk: 'Raw tool output accumulating in context degrades instruction recall.', fix: 'Compact to distilled state and offload raw payloads outside the window.' },
  { slug: 'survivorship-bias', pattern: /\binner join\b[^.]*\borders\b|only (active|current|retained) (customers|users)/, risk: 'Filtering to survivors drops churned or non-converting entities and inflates averages.', fix: 'Start from the full population (LEFT JOIN from users) and include churned entities.' },
  { slug: 'sessionization', pattern: /group by (date|date_trunc)\(/, requiresAnyRule: ['clickstream'], risk: 'Calendar buckets split real visits at midnight and merge unrelated ones.', fix: 'Sessionize with an inactivity gap (e.g. 30 minutes) using LAG over event time.' },
  { slug: 'adstock-diminishing-returns', pattern: /sales\s*~\s*spend|linear regression (of|on) (sales|revenue) (on|against) spend/, risk: 'A linear spend model assumes no carryover and no saturation.', fix: 'Model geometric adstock and Hill saturation; allocate on marginal ROAS.' },
  // Product Management, Frontend, Backend, Systems & Infra anti-patterns
  { slug: 'outcome-vs-output-roadmap', pattern: /measured by sprint velocity|story points delivered|ship \d+ .*features.*on schedule/, risk: 'Measuring roadmap success by feature count or velocity rewards output over customer outcomes.', fix: 'Anchor roadmap bets to measurable customer/business outcomes with clear kill criteria.' },
  { slug: 'assumption-mapping-riskiest-test', pattern: /validate demand only after|build .* before (validating|testing) demand/, risk: 'Deferring demand validation until after a full build risks months of wasted engineering.', fix: 'Run a riskiest-assumption test (prototype, concierge, or fake-door test) before full build.' },
  { slug: 'progressive-rollout-release-rings', pattern: /cut ?over 100%|big[- ]bang (release|launch|cutover)/, risk: 'A 100% big-bang cutover exposes all users to regressions simultaneously.', fix: 'Roll out behind feature flags via progressive release rings (1% -> 10% -> 50% -> 100%).' },
  { slug: 'progressive-rollout-release-rings', pattern: /\bno feature flags\b/, risk: 'Shipping a risky launch without feature flags prevents staged rollout and rapid kill-switching.', fix: 'Gate the launch behind feature flags and progressive release rings.', ignoreNegation: true },
  { slug: 'virtualized-list-windowing', pattern: /render all \d[\d,]* .*in the dom|mount all \d[\d,]* rows/, risk: 'Rendering thousands of DOM nodes at once stalls layout, scrolling, and INP.', fix: 'Use virtualized list windowing to mount only visible rows.' },
  { slug: 'ui-state-machines', pattern: /isloading,\s*iserror|separate .*boolean flags|boolean flag soup/, risk: 'Independent boolean flags permit impossible concurrent UI states.', fix: 'Replace boolean flags with a finite state machine or discriminated union.' },
  { slug: 'reduced-motion-accessible-focus', pattern: /outline:\s*none|focus rings are hidden/, risk: 'Hiding focus rings breaks keyboard navigation accessibility.', fix: 'Keep high-contrast `:focus-visible` outlines and respect `prefers-reduced-motion`.' },
  { slug: 'layout-thrashing-reflow', pattern: /offsetheight.*style\.height|read\w* offset(height|width|top).*set\w* style/, risk: 'Interleaving DOM layout reads and style writes in a loop forces synchronous reflow per node.', fix: 'Batch reads before writes in `requestAnimationFrame` or use compositor transforms.' },
  { slug: 'api-idempotency-keys', pattern: /without (any )?(deduplication|idempotency)[- ](key|header)/, risk: 'Retrying mutating POST requests without an idempotency key causes duplicate charges or writes.', fix: 'Require and persist a client-generated `Idempotency-Key` with response replay.', ignoreNegation: true },
  { slug: 'n-plus-one-query-problem', pattern: /for loop query|inside a for loop.*query|orm lazy load(ing)?/, risk: 'Querying inside a loop or ORM lazy loading triggers N+1 database round-trips.', fix: 'Batch queries with DataLoader, JOINs, or eager loading.' },
  { slug: 'keyset-cursor-pagination', pattern: /limit \d+\s+offset|offset page \*|offset pagination/, risk: 'Deep SQL OFFSET scans degrade linearly and skip or duplicate rows on concurrent inserts.', fix: 'Switch to indexed keyset (cursor) pagination.' },
  { slug: 'transactional-outbox-relay', pattern: /directly call kafka\.send|commit .* and then directly (call|publish)/, risk: 'Dual-writing to a DB and broker loses events when either call fails.', fix: 'Write events to an outbox table in the same DB transaction and relay asynchronously.' },
  { slug: 'zero-downtime-schema-migration', pattern: /alter table \w+ rename column|rename column .* directly in production/, risk: 'In-place column renames lock hot tables and break currently deployed app instances.', fix: 'Use expand-and-contract migrations across two releases.' },
  { slug: 'webhook-hmac-replay-protection', pattern: /trusts the incoming json body directly/, risk: 'Unverified webhook endpoints accept forged payloads and replay attacks.', fix: 'Verify raw-body HMAC signatures in constant time and reject stale timestamps.' },
  { slug: 'webhook-hmac-replay-protection', pattern: /without verifying (the )?hmac/, risk: 'Skipping HMAC signature verification allows forged webhook events.', fix: 'Verify raw-body HMAC signatures in constant time and reject stale timestamps.', ignoreNegation: true },
  { slug: 'token-bucket-rate-limiting', pattern: /unlimited request rate/, risk: 'Unthrottled public APIs let bursty or abusive callers exhaust shared capacity.', fix: 'Enforce per-tenant token-bucket rate limits with 429 + Retry-After.' },
  { slug: 'token-bucket-rate-limiting', pattern: /no per-tenant throttling/, risk: 'Public endpoints without per-tenant throttling let one caller exhaust shared capacity.', fix: 'Enforce per-tenant token-bucket rate limits with 429 + Retry-After.', ignoreNegation: true },
  { slug: 'http-db-connection-pooling', pattern: /fresh direct tcp connection/, risk: 'Direct per-invocation DB connections exhaust `max_connections` during serverless spikes.', fix: 'Route serverless DB traffic through PgBouncer or RDS Proxy.' },
  { slug: 'http-db-connection-pooling', pattern: /without a connection pool/, risk: 'Opening serverless DB connections without a pooler exhausts `max_connections`.', fix: 'Route serverless DB traffic through PgBouncer or RDS Proxy.', ignoreNegation: true },
  { slug: 'exponential-backoff-jitter', pattern: /immediate fixed-interval retr|fixed[- ]interval retries in a tight loop/, risk: 'Synchronized fixed-interval retries amplify outages into retry storms.', fix: 'Use capped exponential backoff with full jitter and a retry budget.' },
  { slug: 'service-slo-error-budget', pattern: /page (the )?on[- ]call .* whenever cpu|paging on (raw )?cpu/, risk: 'Paging on raw CPU utilization causes alert fatigue without measuring user impact.', fix: 'Page on multi-window SLO error-budget burn rate instead of host CPU.' },
  { slug: 'cache-stampede-singleflight', pattern: /every incoming request queries (postgres|the database) directly/, risk: 'Concurrent misses on an expired hot key create a database-crushing cache stampede.', fix: 'Coalesce concurrent misses with singleflight locking and jittered TTLs.' },
  { slug: 'cache-stampede-singleflight', pattern: /without request coalescing/, risk: 'Cache misses without request coalescing allow concurrent stampedes against origin.', fix: 'Coalesce concurrent misses with singleflight locking and jittered TTLs.', ignoreNegation: true },
  { slug: 'replication-lag-read-your-writes', pattern: /immediately redirect .* read replica|served from an async read replica/, risk: 'Reading from an async replica right after writing returns stale data to the writer.', fix: 'Route post-write reads to the primary or gate on replica LSN.' },
  { slug: 'graceful-shutdown-connection-draining', pattern: /kill the http server immediately/, risk: 'Immediate exit on SIGTERM drops active requests and causes 502 errors during deploys.', fix: 'Fail readiness probes first and drain in-flight requests before shutdown.' },
  { slug: 'graceful-shutdown-connection-draining', pattern: /without draining in-flight/, risk: 'Exiting without draining in-flight requests causes 502 errors during deploys.', fix: 'Fail readiness probes first and drain in-flight requests before shutdown.', ignoreNegation: true },
  { slug: 'multi-tenant-noisy-neighbor-isolation', pattern: /single unbounded fifo queue/, risk: 'A single bursty tenant in a shared unbounded queue starves all other tenants.', fix: 'Enforce per-tenant concurrency quotas, fair scheduling, or isolated pools.' },
  { slug: 'multi-tenant-noisy-neighbor-isolation', pattern: /no per-tenant quotas/, risk: 'Shared multi-tenant workers without per-tenant quotas allow noisy neighbors to starve others.', fix: 'Enforce per-tenant concurrency quotas, fair scheduling, or isolated pools.', ignoreNegation: true },
];
