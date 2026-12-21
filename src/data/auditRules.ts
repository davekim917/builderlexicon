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
  // Deepened flagship domains (PM, Frontend, Backend, Systems & Infra)
  {
    id: "pm-mvp-build",
    concept: "MVP build plan",
    when: [/\bmvp\b[^.]*\b(\d+|three|four|five|six|nine|twelve|several)[- ](months?|quarters?|sprints?)\b/, /\b(build|building|ship|shipping|launch|launching) (an? |the |our )?(full |complete |first )?mvp\b/, /\bminimum viable product\b/],
    requires: [
      { slug: "prototype-vs-mvp-trap", severity: "critical", coveredBy: [/\bprototype/, /wizard[- ]of[- ]oz/, /\bconcierge\b/, /fake[- ]door|painted[- ]door/, /kill criteri/, /learning goal/], riskIfOmitted: "A months-long build labeled MVP answers a desirability question a one-week prototype could have answered, and a flop gets blamed on execution instead of read as evidence.", constraintToAdd: "State the single question the MVP must answer, test desirability and usability first with the cheapest prototype, and give the MVP a kill criterion and review date.", acceptanceCriterion: "The plan names the open question, the prototype or manual test already run against it, and a written MVP kill criterion (e.g., week-4 retention floor) with a review date." },
      { slug: "customer-interview-mom-test", severity: "recommended", coveredBy: [/customer interviews?/, /problem interviews?/, /mom test/, /past behavio/, /interviewed \d+/, /paid pilot|letter of intent|deposit/], riskIfOmitted: "Demand rests on demo compliments and would-you-buy answers, which predict little about real adoption.", constraintToAdd: "Cite story-based interviews about past behavior and at least one costly commitment (pilot, deposit, data access) before committing build time.", acceptanceCriterion: "Demand evidence lists past-behavior interview findings and the commitments customers actually made, with compliments excluded." },
    ],
  },
  {
    id: "pm-market-sizing",
    concept: "market sizing / business case",
    when: [/\btam\b/, /\btotal addressable market\b/, /\bmarket (size|sizing)\b/, /\b\d+(\.\d+)?% of (the |a |an |this )?[a-z -]*market\b/],
    requires: [
      { slug: "opportunity-sizing-tam-sam-som", severity: "critical", coveredBy: [/bottom[- ]up/, /\bsom\b/, /serviceable (obtainable|addressable)/, /\bsam\b/, /reachable (accounts|customers)/], riskIfOmitted: "A top-down share of a headline TAM hides every assumption that decides whether the bet is worth making.", constraintToAdd: "Size the opportunity bottom-up: countable reachable accounts × observed adoption × contract value, narrowing TAM to SAM to SOM with explicit filters.", acceptanceCriterion: "The business case shows a bottom-up SOM built from countable or observed inputs and names the input whose halving would kill the bet." },
    ],
  },
  {
    id: "pm-ai-autonomy",
    concept: "AI feature that acts automatically",
    when: [/\b(ai|llm|copilot|assistant|agent|model)\b[^.]*\bauto[- ]?(apply|applies|applied|send|sends|approve|approves|execute|executes)\b/, /\b(ai|llm|copilot|assistant|agent|model)\b[^.]*\bautomatically (send|sends|apply|applies|issue|issues|update|updates|refund|refunds|delete|deletes|approve|approves)\b/],
    requires: [
      { slug: "human-in-the-loop-ux-handoff", severity: "critical", coveredBy: [/human[- ]in[- ]the[- ]loop/, /review queue/, /\bapproval (step|queue|tier)s?\b/, /autonomy (tiers?|levels?)/, /blast radius/, /suggest(ion)? mode/], riskIfOmitted: "Irreversible AI actions (sends, refunds, deletes) ship on average accuracy, or every action gets a generic confirm dialog that users rubber-stamp.", constraintToAdd: "Assign each AI action an autonomy tier (auto-apply, suggest, review) by blast radius, reversibility and calibrated confidence, and design review with evidence and cheap rejection.", acceptanceCriterion: "Every AI action is mapped to an autonomy tier; irreversible actions require a review step that shows evidence, and reviewer catch rate is measured with seeded items." },
      { slug: "graceful-degradation-ai-fallback", severity: "recommended", coveredBy: [/fallback/, /degradation/, /degrade gracefully/, /circuit breaker/, /\babstain/, /outage (plan|mode)/], riskIfOmitted: "When the model is slow, down or unsure, users get a spinner, a generic error or a confident fabricated action.", constraintToAdd: "Specify a degradation ladder mapping each failure trigger (timeout, outage, low confidence) to a designed fallback experience, down to the non-AI workflow.", acceptanceCriterion: "The spec lists each failure trigger with its fallback rung and user-facing copy, and the non-AI path remains reachable." },
    ],
  },
  {
    id: "pm-ai-launch-gate",
    concept: "AI feature launch threshold",
    when: [
      /\b(launch|ship|go[- ]live|release)\b[^.]{0,60}\b(ai|llm|genai|copilot|chatbot|assistant|model)\b[^.]{0,60}\b(once|when|if|after)\b[^.]{0,50}\b(accuracy|eval|pass rate|quality|score)\b/,
      /\b(ai|llm|genai|copilot|chatbot|assistant|model)\b[^.]{0,60}\b(launch|ship|go[- ]live|release)\b[^.]{0,60}\b(once|when|if|after)\b[^.]{0,50}\b(accuracy|eval|pass rate|quality|score)\b/,
      /\b(ship|launch|go[- ]live|release)\b[^.]{0,60}\b(once|when|if|after)\b[^.]{0,50}\b(ai|llm|genai|model)\s+(eval|accuracy|pass rate|score)\b[^.]{0,40}\b\d{2}(?:\.\d+)?%/,
    ],
    requires: [
      { slug: "ai-eval-acceptance-criteria", severity: "critical", coveredBy: [/severity[- ]tier/, /critical failures?/, /confidence interval|lower bound|wilson/, /launch bar/], riskIfOmitted: "A blended or point-estimate pass rate on a small eval set certifies quality it has not shown, and one critical failure gets averaged away.", constraintToAdd: "Gate launch on severity-tiered criteria: zero critical failures, and major criteria judged on the confidence-interval lower bound over a frozen eval set.", acceptanceCriterion: "Launch criteria list each failure mode's severity tier, require zero critical failures, and compare the 95% lower bound of each major criterion to its bar." },
      { slug: "latency-vs-accuracy-product-budget", severity: "recommended", coveredBy: [/latency budget/, /\bp9[59]\b/, /time to first token|\bttft\b/, /response[- ]time (budget|target|slo)/], riskIfOmitted: "The model is chosen on accuracy alone and the surface turns out too slow for the interaction after launch.", constraintToAdd: "Write a p95 latency budget for the surface from its interaction type and pick the most accurate configuration that fits inside it.", acceptanceCriterion: "The spec states the surface's p95 latency budget and shows the chosen model meets it on the same eval set used for accuracy." },
    ],
  },
  {
    id: "pm-prioritization-scoring",
    concept: "backlog prioritization scoring (RICE / ICE / WSJF)",
    when: [/\b(rice|ice) scor(e|es|ing)\b/, /\bscore the backlog\b/, /\bprioriti[sz]ation (framework|score|scoring)\b.*\b(rice|ice|wsjf|score order)\b/, /\bwsjf\b/],
    requires: [
      { slug: "rice-ice-scoring-traps", severity: "recommended", coveredBy: [/calibrat(e|ed|ion)/, /shared (reach )?(window|unit)/, /anchored impact/, /confidence (cap|capped|bands?|evidence)/, /review(ed)? the top .* by hand/], riskIfOmitted: "Uncalibrated scores let reach-window mismatches and 100% confidence decide the roadmap order while looking objective.", constraintToAdd: "Fix one reach unit and window, anchored impact steps and evidence-based confidence bands before scoring, then review the top of the list by hand.", acceptanceCriterion: "Every scored item uses the same reach window, confidence reflects logged evidence, and the top five are reviewed for deadlines and dependencies before commitment." },
      { slug: "weighted-shortest-job-first", severity: "recommended", coveredBy: [/\bwsjf\b/, /weighted shortest job/, /cost of delay/, /\bcd3\b/, /time critical(ity)?/, /column by column/, /job size/], riskIfOmitted: "A value-only score ignores urgency and size, so deadline-bound small items wait behind large broad ones.", constraintToAdd: "Add time sensitivity: rank time-critical work by cost of delay over job size, scoring each component column by column.", acceptanceCriterion: "Deadline-bound items carry an explicit time-criticality or cost-of-delay score that can change their rank." },
    ],
  },
  {
    id: "pm-goal-metrics",
    concept: "north star targets and team goals tied to incentives",
    when: [/\bnorth star (metric|goal|target)\b.*\b(okrs?|target|goal|bonus|quarter)\b/, /\bokrs?\b.*\b(bonus|compensation|incentive|performance review)\b/, /\b(team|squad) (bonus|incentive) (is )?tied to\b/],
    requires: [
      { slug: "north-star-vs-guardrail-metrics", severity: "critical", coveredBy: [/guardrails?/, /health metrics?/, /\b(floor|ceiling|band)s? (for|on|of)\b/], riskIfOmitted: "Pushing a single North Star with no banded guardrails lets growth be bought with margin, support load or user trust unseen.", constraintToAdd: "Add 3-5 guardrail metrics with a floor or ceiling and a named owner who can pause the bets that breach them.", acceptanceCriterion: "The goal doc lists guardrails with bands, owners and a pre-agreed trade-off rule, reviewed across all launches." },
      { slug: "counter-metrics-goodhart-guard", severity: "recommended", coveredBy: [/counter[- ]metrics?/, /balancing metrics?/, /paired metrics?/, /goodhart/, /how (it|the number) moved/], riskIfOmitted: "A target tied to incentives with no counter-metric rewards the cheapest gaming tactic, such as notification spam to lift actives.", constraintToAdd: "Pair each target with a counter-metric its cheapest shortcut would damage, a tolerance band and a how-it-moved review, fixed before commitment.", acceptanceCriterion: "Each target names a counter-metric, its tolerance and a reviewer, and credit requires the counter-metric inside tolerance." },
    ],
  },
  {
    id: "pm-pricing-change",
    concept: "pricing / packaging change",
    when: [/\bpricing (strategy|model|change|decision|plan|prd|spec)\b/, /\b(raise|raising|increase|increasing|set|setting|change|changing) (our |the )?(list )?prices?\b/, /\bprice (increase|change|point)s?\b.*\b(plans?|customers?|launch|rollout)\b/, /\b(launch|introduce|add)(ing)? (a |an )?(new )?(premium|pro|business|team) plan\b/],
    requires: [
      { slug: "willingness-to-pay-van-westendorp", severity: "critical", coveredBy: [/willingness[- ]to[- ]pay/, /van westendorp/, /price sensitivity/, /conjoint/, /(randomized|live|a\/b) price test/, /price test/], riskIfOmitted: "A price set from intuition or a competitor benchmark can leave revenue on the table or stall conversion, with no evidence of the range buyers accept.", constraintToAdd: "Measure willingness to pay by segment (Van Westendorp or conjoint) with ideal-customer respondents, then confirm the chosen price with a behavioral test before rollout.", acceptanceCriterion: "The spec cites segmented willingness-to-pay evidence and a live price or conversion test with a pass threshold before the new price reaches all customers." },
      { slug: "good-better-best-tier-fencing", severity: "recommended", coveredBy: [/good[- ]better[- ]best/, /\bfences?\b/, /plan mix/, /upgrade triggers?/, /segment(-| )specific (limits|capabilities|needs)/], riskIfOmitted: "Without segment-matched fences, high-value buyers stay on the entry plan or entry users churn at a wall that gates a basic capability.", constraintToAdd: "Map each plan boundary to a capability or limit one segment needs and another does not, name the intended default plan, and log every fence hit.", acceptanceCriterion: "Each plan boundary is tied to a named segment need, the target plan mix is stated, and fence-hit events are instrumented." },
    ],
  },
  {
    id: "pm-upmarket",
    concept: "moving a self-serve product upmarket",
    when: [/\bmov(e|ing) upmarket\b/, /\b(self[- ]serve|plg|product[- ]led)\b.*\benterprise (customers?|accounts?|deals?|sales|motion|buyers?)\b/, /\benterprise (sales|motion|push|expansion)\b.*\b(self[- ]serve|plg|product[- ]led)\b/, /\b(hire|hiring) (\d+ )?enterprise (account executives|aes|reps|sales)\b/],
    requires: [
      { slug: "self-serve-to-enterprise-chasm", severity: "critical", coveredBy: [/\bsso\b|\bsaml\b|\bscim\b/, /security (review|questionnaire|package)|soc ?2/, /enterprise readiness/, /audit logs?/], riskIfOmitted: "Enterprise deals earned by bottom-up usage stall in security and procurement review, so new sales headcount burns months without closing.", constraintToAdd: "Ship the enterprise readiness baseline (SSO, SCIM provisioning, admin roles, audit logs, a security package and procurement terms) before or alongside sales hires, with usage-triggered sales assist.", acceptanceCriterion: "The plan names each enterprise buyer gate (security, identity, admin, procurement) with an owner and ship date, and keeps self-serve open for small teams." },
      { slug: "ideal-customer-profile-icp", severity: "recommended", coveredBy: [/ideal customer profile|\bicp\b/, /target account (profile|criteria)/, /best[- ]fit (customers?|accounts?)/, /fit (score|criteria)/], riskIfOmitted: "Sales chases every large logo, including accounts that will never retain, and their custom requests take over the roadmap.", constraintToAdd: "Define the enterprise ideal customer profile from accounts that already retain and expand, using traits observable before purchase, and route only fit accounts to sales.", acceptanceCriterion: "Target accounts are qualified against a written ICP derived from retention and expansion data." },
    ],
  },
  {
    id: "pm-cross-team-delivery",
    concept: "cross-team delivery plan / fixed launch date",
    when: [/\bcross[- ]team (project|initiative|launch|dependenc(y|ies))\b/, /\bdepends on (the )?[a-z]+ team\b/, /\b(hard|fixed) (launch )?(deadline|date)\b.*\b(teams?|vendors?|partners?|apis?)\b/, /\blaunch (plan|timeline)\b.*\b(platform|partner|vendor|legal) (team|review|approval)\b/],
    requires: [
      { slug: "dependency-mapping-critical-path", severity: "critical", coveredBy: [/critical path/, /dependenc(y|ies) (map|graph|register)/, /dependencies (are )?(mapped|tracked|owned)/, /need[- ]by dates?/], riskIfOmitted: "Unmapped cross-team dependencies make the impact of any slip unknowable, and approvals or other teams' work surface in launch week.", constraintToAdd: "Map every launch dependency including other teams and approvers, mark the critical path, and give each handoff a named owner and need-by date confirmed in the owning team's plan.", acceptanceCriterion: "The plan shows a dependency map with the critical path marked and every cross-team handoff has an owner and confirmed need-by date." },
      { slug: "pre-mortem-risk-register", severity: "recommended", coveredBy: [/pre[- ]?mortem/, /risk (register|log)/, /risks? (owners?|mitigations?|triggers?)/, /raid log/], riskIfOmitted: "Optimism and seniority suppress known doubts, so launch-killing risks go unowned until they fire.", constraintToAdd: "Run a pre-mortem at kickoff and register each credible risk with likelihood, impact, an owner, an early-warning trigger and a mitigation.", acceptanceCriterion: "A risk register exists with an owner and observable trigger per risk and is reviewed at each milestone." },
      { slug: "scope-hammering-fixed-time", severity: "recommended", coveredBy: [/must[- ]haves?.*nice[- ]to[- ]haves?/, /scope (hammer|cut|trade[- ]?off)/, /variable scope/, /cut scope/], riskIfOmitted: "With date and scope both fixed, the only release valve left is overtime or cutting quality, and the date slips anyway.", constraintToAdd: "Separate must-haves from nice-to-haves and state that scope, not the date or quality, flexes when the plan slips.", acceptanceCriterion: "Each scope is tagged must-have or nice-to-have, and the plan names what is cut first if the critical path slips." },
    ],
  },
  {
    id: "pm-spec-learning",
    concept: "PRD / feature spec authoring",
    when: [/\bprd\b/, /\bproduct requirements doc(ument)?\b/, /\bfeature spec\b/],
    requires: [
      { slug: "prd-one-pager-working-spec", severity: "critical", coveredBy: [/non[- ]goals?/, /out of scope/, /problem statement/, /open questions?/, /one[- ]pager/], riskIfOmitted: "A solution-first spec with no problem evidence or non-goals invites scope creep and gives the team no basis to judge simpler alternatives.", constraintToAdd: "Write the spec as a one- to two-page living document with problem evidence, an outcome metric, explicit non-goals, an appetite and owned open questions.", acceptanceCriterion: "The spec states the problem with evidence, lists at least two non-goals and an outcome metric with baseline and target, and keeps a dated decision log." },
      { slug: "post-launch-retrospective-learning", severity: "recommended", coveredBy: [/retro(spective)?/, /post[- ]launch review/, /predicted (vs\.?|versus) actual/, /review (date|at \d+ days)/, /(30|60|90)[- ]day review/], riskIfOmitted: "Without a scheduled review against a pre-stated prediction, launches are declared done at ship and the team never learns which bets worked.", constraintToAdd: "Record the predicted metric movement and a 30-, 60- or 90-day review date in the spec, and hold a blameless review against it.", acceptanceCriterion: "The spec names a predicted lift and review date, and the review produces owned actions that change a future decision." },
    ],
  },
  {
    id: "fe-xss-html-sinks",
    concept: "unsafe HTML rendering / client XSS sinks",
    when: [/\bdangerouslysetinnerhtml\b|\binnerhtml\b/, /\brender(ing)?\s+(user|markdown|llm|ai)[- ]generated\s+html\b/, /\bcontent[- ]security[- ]policy\b|\bcsp\b.*\b(script-src|unsafe-inline)\b/],
    requires: [
      { slug: "xss-csp-trusted-types-sanitization", severity: "critical", coveredBy: [/\bdompurify\b/, /\btrusted types\b|require-trusted-types-for/, /\bstrict csp\b|strict-dynamic|nonce-/, /allowlist sanitiz(er|ation)/], riskIfOmitted: "Rendering untrusted HTML into DOM sinks without allowlist sanitization, Strict CSP, and Trusted Types exposes the origin to XSS.", constraintToAdd: "Sanitize unavoidable rich HTML at the DOM sink with DOMPurify, validate href/src URL protocols, and enforce nonce-based Strict CSP plus Trusted Types.", acceptanceCriterion: "Untrusted HTML passes through DOMPurify/Trusted Types, dynamic hrefs enforce an https/http/mailto allowlist, and CSP omits unsafe-inline." },
    ],
  },
  {
    id: "fe-fetch-race-cancel",
    concept: "search-as-you-type / filter async fetch in UI",
    when: [/\bsearch[- ]as[- ]you[- ]type\b|\bautocomplete\s+(input|search|box)\b/, /\b(on every keystroke|per keystroke)\b.*\b(fetch|api|request|query)\b/, /\buseeffect\b.*\bfetch\(/],
    requires: [
      { slug: "request-race-abort-controller", severity: "critical", coveredBy: [/\babortcontroller\b|\babortsignal\b/, /cancel(s|ling|ed)?\s+(in-flight|previous|stale|superseded)\s+(fetch|request)/, /\bmonotonic\s+(request\s+)?(id|sequence)\b|\bignore\s+flag\b/], riskIfOmitted: "Out-of-order network responses from earlier keystrokes or filter switches silently overwrite fresher UI results.", constraintToAdd: "Pass an AbortController signal into every cancellable fetch, abort superseded requests on cleanup, and ignore AbortError in UI error handlers.", acceptanceCriterion: "Rapid filter or query changes abort prior in-flight requests so older slow responses never overwrite newer results." },
      { slug: "debouncing-throttling-input-scheduling", severity: "recommended", coveredBy: [/\bdebounc(e|ed|ing)\b/, /\bthrottl(e|ed|ing)\b/, /\busedeferredvalue\b|\bstarttransition\b/], riskIfOmitted: "Firing unthrottled API requests or heavy synchronous renders on every keystroke floods backends and stalls typing responsiveness.", constraintToAdd: "Keep controlled input state synchronous, debounce outbound search queries (150-300 ms), and defer heavy local list renders with transitions.", acceptanceCriterion: "Text input updates with zero lag while outbound search queries are debounced and cancelled cleanly." },
    ],
  },
  {
    id: "fe-modal-focus-trap",
    concept: "modal dialog focus containment",
    when: [/\b(custom\s+)?modal\s+(dialog|overlay|backdrop)\b/, /\bopen(s|ing)?\s+a\s+modal\b|\bmodal\s+popup\b/],
    requires: [
      { slug: "focus-trap-inert-modal-dialog", severity: "critical", coveredBy: [/\bshowmodal\(\)\b|native\s+`?<dialog>`?/, /\binert\b/, /\bfocus\s+trap(ping|ped)?\b.*\brestore\s+focus\b|\brestore(s|ing)?\s+focus\s+to\s+the\s+(trigger|opener)/], riskIfOmitted: "Without showModal() or background inertness, keyboard Tab and screen readers escape behind the backdrop and focus is lost on close.", constraintToAdd: "Use native `<dialog>.showModal()` or mark background roots `inert` with explicit focus trapping, Escape dismissal, and focus restoration to the trigger on close.", acceptanceCriterion: "Tab stays trapped inside the open modal, background content is inert, Escape closes it, and focus returns to the triggering control." },
    ],
  },
  {
    id: "fe-cls-media-reservation",
    concept: "responsive images / async banners / CLS geometry",
    when: [/\b(hero|product|card)\s+images?\b.*\b(load(ing|s)?|responsive|cls|width|height|aspect)\b/, /\b(inject|insert)(s|ing)?\s+(a\s+)?(promo|cookie|announcement|consent)\s+banner\b/, /\bdimensionless\s+`?<img>`?|without\s+width\s+or\s+height\b/],
    requires: [
      { slug: "layout-shift-aspect-ratio-reservation", severity: "critical", coveredBy: [/\baspect-ratio\b/, /intrinsic\s+(width|dimensions)/, /explicit\s+width\s+and\s+height/, /reserve(s|d|ing)?\s+(exact\s+)?(space|geometry|height|slot)/], riskIfOmitted: "Dimensionless media and post-load injected banners cause visible page jumps and fail the CLS <= 0.1 Core Web Vital.", constraintToAdd: "Declare explicit width/height or CSS aspect-ratio on all media and reserve slot geometry (or overlay banners) before first paint.", acceptanceCriterion: "Images, embeds, and async slots reserve final dimensions in initial HTML/CSS with field CLS <= 0.1." },
    ],
  },
  {
    id: "fe-main-thread-compute",
    concept: "heavy client-side browser parsing / computation",
    when: [/\bparse\s+(a\s+)?(\d+\s*mb|large|huge|massive)\s+(csv|json|parquet|file)\b.*\b(browser|client|main thread|ui)\b/, /\bsynchronous(ly)?\s+(in|on)\s+the\s+(browser\s+)?main\s+thread\b/, /\bclient[- ]side\s+(csv|json|full-text|search)\s+(parsing|indexing)\b/],
    requires: [
      { slug: "web-workers-off-main-thread", severity: "critical", coveredBy: [/\bweb\s+worker(s)?\b/, /\boff[- ]main[- ]thread\b/, /\btransferable\b|\barraybuffer\b.*transfer/], riskIfOmitted: "Running heavy parsing or indexing synchronously on the UI thread blocks clicks, scrolling, and typing for hundreds of milliseconds.", constraintToAdd: "Offload > 50 ms CPU-bound parsing and indexing to a long-lived Web Worker using Transferable ArrayBuffers to avoid structured-clone stalls.", acceptanceCriterion: "Heavy browser compute executes in a Web Worker with transferable buffers while main-thread INP stays <= 200 ms." },
      { slug: "main-thread-long-tasks-yielding", severity: "recommended", coveredBy: [/\bscheduler\.yield\b/, /\byield(s|ing)?\s+to\s+the\s+main\s+thread\b/, /\bchunks?\s+under\s+50\s*ms\b|\blong\s+task(s)?\b/], riskIfOmitted: "Unchunked main-thread work exceeding 50 ms stalls pending user interactions and regresses field INP.", constraintToAdd: "Keep main-thread task slices under 50 ms and yield via scheduler.yield() between independent work units.", acceptanceCriterion: "Interactive flows break long tasks into <= 50 ms yielded slices with zero dropped user input." },
    ],
  },
  {
    id: "fe-realtime-socket-client",
    concept: "browser WebSocket / SSE realtime client",
    when: [/\b(browser|frontend|client|react)\b.*\b(websocket|event\s*source|sse)\b.*\b(reconnect|disconnect|drop|live|stream)\b/, /\bwebsocket\s+(client|connection)\b.*\b(retry|reconnect|loop)\b/],
    requires: [
      { slug: "websocket-sse-client-reconnection", severity: "critical", coveredBy: [/\bjitter(ed)?\s+(exponential\s+)?backoff\b/, /\blast-event-id\b|\bcursor\s+replay\b|\bsnapshot\s+resync\b/, /\bheartbeat\b|\bping[-\/ ]pong\b/], riskIfOmitted: "Fixed-interval browser reconnects create synchronized thundering herds after deploys and silently drop events emitted during disconnects.", constraintToAdd: "Use heartbeat liveness checks, capped exponential backoff with full jitter, Last-Event-ID/cursor replay, and full snapshot fallback on gaps.", acceptanceCriterion: "Socket drops trigger jittered backoff, zombie links are detected by heartbeats, and missed events replay or resync cleanly." },
    ],
  },
  {
    id: "fe-widget-error-boundaries",
    concept: "frontend crash isolation & recovery",
    when: [/\b(react|frontend|dashboard)\b.*\b(widget|chart|embed|panel)\b.*\b(crash|throw|exception|white[- ]screen|error\s+boundar)\b/, /\bwithout\s+(any\s+)?error\s+boundar(y|ies)\b/],
    requires: [
      { slug: "error-boundaries-graceful-recovery", severity: "critical", coveredBy: [/\bgranular\s+error\s+boundar(y|ies)\b/, /\berror\s+boundar(y|ies)\b.*\b(retry|resetkeys|fallback|isolat)/, /\bcomponentdidcatch\b|\bresetkeys\b/], riskIfOmitted: "An uncaught render exception in one secondary widget unmounts the entire client app into a blank white screen.", constraintToAdd: "Wrap routes and risky widgets in granular Error Boundaries with resetKeys, actionable Retry fallbacks, and structured error telemetry.", acceptanceCriterion: "A render crash in a secondary widget degrades only that panel with a working Retry action while keeping primary flows usable." },
    ],
  },
  {
    id: "fe-ime-keyboard-composer",
    concept: "chat / tag / search Enter keyboard handler",
    when: [/\b(chat|comment|message|tag)\s+(composer|input|box)\b.*\benter\b/, /\bonkeydown\b.*\benter\b.*\b(send|submit)\b/],
    requires: [
      { slug: "ime-composition-keyboard-handling", severity: "recommended", coveredBy: [/\biscomposing\b/, /\bcompositionstart\b|\bcompositionend\b/, /\bkeycode\s*===?\s*229\b|\bime\b/], riskIfOmitted: "Submitting on bare `key === 'Enter'` without checking `isComposing` prematurely sends half-typed Japanese, Chinese, or Korean IME text.", constraintToAdd: "Guard Enter/Escape handlers with `if (e.isComposing || e.keyCode === 229) return;` and avoid mutating controlled values mid-composition.", acceptanceCriterion: "Pressing Enter to confirm IME candidates commits text without triggering premature send or submit." },
    ],
  },
  {
    id: "be-multi-tenant-rls",
    concept: "shared-schema multi-tenant Postgres database",
    when: [/\bmulti[- ]tenant\b.*\b(postgres|shared[- ]schema|tenant_id|saas\s+db|database)\b/, /\bshared[- ]schema\b.*\btenant/, /\btenant_id\b.*\b(every table|where clause|isolation|postgres|rls)\b/],
    requires: [
      { slug: "multi-tenant-row-level-security", severity: "critical", coveredBy: [/\brow[- ]level security\b|\brls\b/, /\bforce row level security\b/, /\bset local\b.*tenant/, /\bnon[- ]owner\b.*bypassrls/], riskIfOmitted: "Relying only on application WHERE tenant_id filters leaks cross-tenant data whenever a single query, script, or ORM call omits it.", constraintToAdd: "Enforce forced Postgres RLS policies on tenant_id, bind the tenant with SET LOCAL per transaction, and connect as a non-owner role without BYPASSRLS.", acceptanceCriterion: "Forced RLS policies filter every multi-tenant table using SET LOCAL app.tenant_id under a non-owner role, and unset tenant contexts return zero rows." },
    ],
  },
  {
    id: "be-jwt-oauth-auth",
    concept: "OAuth 2.0 public client login & JWT validation",
    when: [/\bjwt\b.*\b(middleware|verify|validat|auth|access tokens?|logout|revok)\b/, /\b(verify|validat\w*|auth\s+middleware)\b.*\bjwt\b/, /\boauth\s*2(\.0|\.1)?\b.*\b(spa|single[- ]page|mobile|implicit|pkce|refresh tokens?)\b/, /\brefresh tokens?\b.*\b(localstorage|spa|mobile|rotate|rotation)\b/],
    requires: [
      { slug: "jwt-validation-revocation-pitfalls", severity: "critical", coveredBy: [/algorithm allowlist|pin(ned|ning)?\s+(the\s+)?(alg|algorithm)|rs256|eddsa/, /\biss\b.*\baud\b.*\bexp\b|audience\s+(claim\s+)?check/, /\bjti\b.*(denylist|blacklist|revok)|short[- ]lived\s+access\s+tokens?/], riskIfOmitted: "Trusting the JWT alg header, skipping audience checks, or issuing long-lived tokens without revocation lets forged or stolen tokens access any service.", constraintToAdd: "Pin an explicit algorithm allowlist, verify JWKS signature plus iss/aud/exp claims, keep access tokens to 5–15 min, and enforce a jti denylist or token version for revocation.", acceptanceCriterion: "JWT middleware rejects alg=none, wrong-audience, expired, and revoked jti tokens with 401." },
      { slug: "oauth2-pkce-token-rotation", severity: "recommended", coveredBy: [/\bpkce\b|\bs256\b|code_verifier|code_challenge/, /refresh token rotation|token family\s+revoc/, /authorization code flow/], riskIfOmitted: "Public SPA or mobile clients using the deprecated implicit flow or unrotated refresh tokens cannot detect or contain stolen credentials.", constraintToAdd: "Use Authorization Code flow with PKCE (S256), exact redirect URI matching, and rotating refresh tokens with token-family revocation on reuse.", acceptanceCriterion: "Public clients complete OAuth via PKCE S256 and reusing an already-rotated refresh token revokes the entire token family." },
    ],
  },
  {
    id: "be-ssrf-user-urls",
    concept: "server-side fetch of user-supplied URLs",
    when: [/\b(user|customer)[- ]supplied\s+(webhook\s+)?urls?\b/, /\blink preview\b.*\b(fetch|url|http|server)\b/, /\b(webhook sender|url fetcher|image import|pdf renderer)\b.*\b(url|http|fetch|egress|ssrf)\b/, /\bssrf\b/],
    requires: [
      { slug: "ssrf-egress-allowlist-defense", severity: "critical", coveredBy: [/\begress proxy\b/, /resolve.*ip.*allowlist|reject(s|ing)?\s+private.*(ip|cidr|range|link[- ]local)/, /\bimdsv2\b/, /connect(s|ing)?\s+to\s+the\s+(validated|checked)\s+ip|re[- ]validat(e|ing)\s+redirects/], riskIfOmitted: "Fetching arbitrary user-supplied URLs lets attackers pivot into private VPC services or steal cloud credentials from 169.254.169.254 via redirects or DNS rebinding.", constraintToAdd: "Resolve DNS once, reject private/loopback/link-local IPs, connect to the validated IP, re-validate redirects, route through an egress proxy, and require IMDSv2.", acceptanceCriterion: "User-supplied URL fetches route through an isolated egress proxy that blocks RFC1918/link-local IPs across DNS resolution and redirects." },
    ],
  },
  {
    id: "be-wallet-ledger",
    concept: "financial wallet / ledger balance mutations",
    when: [/\bwallet\s+balance\b|\buser\s+wallets?\b/, /\b(financial|payment|account)\s+ledger\b/, /\bdouble[- ]entry\b|\bledger_entries\b/],
    requires: [
      { slug: "double-entry-ledger-immutability", severity: "critical", coveredBy: [/\bdouble[- ]entry\b/, /zero[- ]sum|debits?\s+and\s+credits?|balanced\s+(entries|transactions)/, /reversing\s+(entry|entries|transaction)|immutable\s+(entries|ledger)/], riskIfOmitted: "Updating a mutable balance column in place loses history, silently drifts on retried updates, and makes reconciliation impossible.", constraintToAdd: "Model value movements as immutable, zero-sum double-entry transactions in integer minor units, derive balances from entries, and correct errors with reversing entries.", acceptanceCriterion: "Every ledger transaction sums to zero per currency in integer minor units, and UPDATE/DELETE are revoked on ledger_entries." },
      { slug: "audit-log-tamper-evident-trail", severity: "recommended", coveredBy: [/hash[- ]chain(ed|ing)?/, /tamper[- ]evident\s+audit/, /write[- ]once|worm\s+storage|anchor(ed|ing)?\s+(the\s+)?(chain\s+)?head/], riskIfOmitted: "Without a tamper-evident audit trail, insider edits or deleted administrative actions go undetected during compliance reviews or incident response.", constraintToAdd: "Append canonical, hash-chained audit events in the action's transaction, restrict the table to INSERT, and anchor the chain head to write-once external storage.", acceptanceCriterion: "Scheduled chain verification checks every hash link and confirms the chain head matches the external write-once anchor." },
    ],
  },
  {
    id: "be-async-long-jobs",
    concept: "long-running synchronous API export / import job",
    when: [/\b(csv|report|pdf)\s+export\s+endpoint\b/, /\blong[- ]running\s+(api\s+)?(request|export|import|job|operation)\b/, /\bsynchronous\s+(export|import|transcod|report)\b/],
    requires: [
      { slug: "async-job-202-accepted-polling", severity: "critical", coveredBy: [/\b202\s+accepted\b/, /status\s+(resource|endpoint|url)|get\s+\/jobs\//, /\bretry[- ]after\b.*poll/], riskIfOmitted: "Holding an HTTP connection open past gateway timeouts drops the response, triggers duplicate client retries, and ties up API worker pools.", constraintToAdd: "Durably record the job with an idempotency key, return 202 Accepted with a Location status URL and Retry-After hint, and deliver the result asynchronously.", acceptanceCriterion: "Slow operations return 202 Accepted within 200 ms with a pollable status URL and deduplicate retries via Idempotency-Key." },
      { slug: "visibility-timeout-heartbeat-leases", severity: "recommended", coveredBy: [/visibility\s+timeout|job\s+lease|ack\s+deadline/, /heartbeat(s|ing)?.*(lease|extend|timeout)/, /max(imum)?\s+runtime|locked_until/], riskIfOmitted: "Fixed short visibility timeouts cause duplicate concurrent execution on slow jobs, while overly long timeouts stall recovery when a worker crashes.", constraintToAdd: "Claim jobs with a short lease extended by progress heartbeats up to a hard maximum runtime, and keep job handlers idempotent.", acceptanceCriterion: "Long jobs renew leases via heartbeats, stop extending past a max runtime cap, and recover quickly when a worker dies." },
    ],
  },
  {
    id: "be-queue-consumers",
    concept: "background queue / broker consumer worker",
    when: [/\b(sqs|rabbitmq|pubsub|kafka)\s+(queue\s+)?consumer\b/, /\bmessage\s+consumer\b.*\b(retry|retries|poison|dlq|dedup|at[- ]least[- ]once)\b/, /\bworker\s+consumes?\s+(from\s+)?(an?\s+)?(sqs|queue|topic)\b/],
    requires: [
      { slug: "dead-letter-queue-poison-pill", severity: "critical", coveredBy: [/dead[- ]letter\s+queue|\bdlq\b/, /maxreceivecount|redrive\s+policy/, /poison\s+(pill|message).*park/], riskIfOmitted: "Uncapped retries on a malformed poison message burn worker capacity indefinitely and block ordered message groups or partitions.", constraintToAdd: "Cap receive attempts, route failed messages to a monitored DLQ with error context, alert on DLQ depth/age, and maintain a rate-limited redrive path.", acceptanceCriterion: "Poison messages move to the DLQ after bounded retries with error metadata and trigger an alert." },
      { slug: "idempotent-consumer-inbox-pattern", severity: "critical", coveredBy: [/\binbox\s+(table|pattern)\b/, /processed[_ ]messages|on conflict do nothing.*(message_id|event_id)/, /dedup(e|licat\w*)\s+on\s+(the\s+)?(event|message)[_ ]id\b/], riskIfOmitted: "At-least-once delivery after crashes or rebalances executes consumer side effects twice unless deduplication commits atomically with state changes.", constraintToAdd: "Insert the producer's stable message_id into an inbox table in the same database transaction as the business write, and acknowledge only after commit.", acceptanceCriterion: "Replaying the same event_id at a new broker offset produces zero duplicate state mutations." },
    ],
  },
  {
    id: "be-distributed-cron",
    concept: "scheduled cron job across replicated pods",
    when: [/\bcron\s+(job|expression|schedule)\b.*\b(replica|pod|instance|cluster|distributed|email|invoice)\b/, /\bin[- ]process\s+scheduler\b.*\b(replica|pod|instance)\b/, /\bscheduled\s+job\b.*\b(every\s+pod|multiple\s+replicas|run\s+once)\b/],
    requires: [
      { slug: "scheduled-cron-distributed-locking", severity: "critical", coveredBy: [/job_runs|run\s+ledger/, /unique\s+(constraint|index)\s+on\s*\(?job_name.*scheduled_for/, /missed\s+slots?.*catch[- ]up|leader[- ]elected\s+scheduler/], riskIfOmitted: "Running an uncoordinated cron in every replica executes the job once per pod, while ephemeral locks without a run ledger silently skip slots during outages.", constraintToAdd: "Claim each scheduled slot via a unique (job_name, scheduled_for) run-ledger insert, use the slot timestamp as logical date, and alert or catch up missed slots.", acceptanceCriterion: "Across N replicas, each scheduled slot executes once and missed slots during downtime are detected via the run ledger." },
    ],
  },
  {
    id: "be-request-upload-limits",
    concept: "API file upload / request payload handling",
    when: [/\b(file|multipart|video|csv|zip)\s+upload\s+(endpoint|route|api)\b/, /\brequest\s+body\s+(size|limit|buffer)\b/, /\bdecompress(ing)?\s+uploaded\s+(zip|gzip|archive)/],
    requires: [
      { slug: "request-body-size-streaming-limits", severity: "critical", coveredBy: [/\b413\b|payload too large|max\s+body\s+size/, /presigned\s+(upload\s+)?url/, /stream(ing)?\s+(multipart|upload|parse).*byte\s+count/, /decompressed\s+size\s+(cap|limit)/], riskIfOmitted: "Buffering unbounded request bodies or unverified compressed archives in API memory causes OOM crashes under concurrent large or malicious uploads.", constraintToAdd: "Enforce body limits at the gateway and per route (413), stream medium uploads with a byte counter, cap decompressed size, and use presigned URLs for large files.", acceptanceCriterion: "Oversized or zip-bomb payloads abort with 413 without exhausting API memory, and multi-hundred-MB files upload directly to object storage." },
    ],
  },
  {
    id: "sys-leader-fencing",
    concept: "leader election / distributed lock fencing",
    when: [/\bleader election\b/, /\bactive[- ]passive failover\b|\btwo[- ]node failover\b/, /\bdistributed lock\b.*\b(ttl|lease|shared storage|database|writer|fencing|redlock)\b/],
    requires: [
      { slug: "split-brain-quorum-fencing", severity: "critical", coveredBy: [/\bfencing token/, /\bmonotonic (token|epoch|term|revision)\b/, /\bmajority quorum\b.*\bfenc(e|ing)/, /storage (layer |tier )?rejects? stale (tokens?|epochs?|writes?)/], riskIfOmitted: "A paused old leader or lock holder can wake up after lease expiry and overwrite newer state in shared storage, causing split-brain corruption.", constraintToAdd: "Elect leaders via a majority quorum and validate a strictly increasing fencing token atomically inside the storage layer on every write.", acceptanceCriterion: "Storage atomically rejects any write carrying a fencing token older than the highest token already accepted." },
      { slug: "leader-lease-clock-drift", severity: "recommended", coveredBy: [/\bmonotonic clock\b|\bclock_monotonic\b/, /\breadindex\b|quorum read[- ]index/, /\bclock (skew|drift)\b.*\b(bound|margin|slew)/], riskIfOmitted: "Computing leader leases with wall-clock timestamps allows an NTP step or clock drift to create overlapping leaders.", constraintToAdd: "Measure lease deadlines exclusively with monotonic clocks plus drift margins, or confirm linearizable reads with quorum ReadIndex.", acceptanceCriterion: "Lease timers use monotonic clocks immune to NTP wall-clock jumps, with explicit drift safety margins." },
    ],
  },
  {
    id: "sys-k8s-resources",
    concept: "Kubernetes pod resource requests, limits & OOM safety",
    when: [/\bkubernetes\b.*\b(cpu limit|memory limit|oomkill|requests and limits|pod spec|container resources|besteffort)\b/, /\bcpu limit\b.*\b(pod|container|millicores|\d+m)\b/, /\bbesteffort\b.*\bqo?s\b|\boomkill(ed)?\b/],
    requires: [
      { slug: "kubernetes-requests-limits-oomkill", severity: "critical", coveredBy: [/memory requests? equal(s| to)? (memory )?limits?/, /requests?\s*==\s*limits?/, /\bgomemlimit\b|-xx:maxrampercentage|--max-old-space-size/, /\bguaranteed qos\b|omit(ting)? tight cpu limits?|avoid(ing)? cfs throttling/], riskIfOmitted: "BestEffort pods or overcommitted memory trigger unpredictable OOMKill 137 evictions, while tight CPU limits stall latency-sensitive pods via Linux CFS throttling.", constraintToAdd: "Set memory requests equal to limits with runtime heap caps at 75-85% of the limit, size CPU requests from p95 usage, and omit tight CPU limits on latency-sensitive pods.", acceptanceCriterion: "Production pods declare memory request == limit with heap headroom and experience < 5% CFS CPU throttled periods under peak load." },
    ],
  },
  {
    id: "sys-k8s-disruption-drain",
    concept: "Kubernetes node upgrades, PDBs & rolling deploy draining",
    when: [
      /\b(node[- ]pool upgrade|cluster upgrade|node drain|pod disruption budget)\b/,
      /\bpdb\b[^.]{0,80}\b(k8s|kubernetes|pods?|nodes?|drain|evict\w*|maxunavailable|minavailable|replicas?)\b/,
      /\b(k8s|kubernetes|pods?|nodes?|drain|evict\w*|replicas?)\b[^.]{0,80}\bpdb\b/,
      /\brolling (deploy|update)\b[^.]{0,80}\b(kubernetes|pods?|502|prestop|endpointslice)\b/,
    ],
    requires: [
      { slug: "pod-disruption-budget-autoscaling", severity: "critical", coveredBy: [/pod disruption budget|\bpdb\b.*(maxunavailable|minavailable)/, /topologyspreadconstraints|spread across (availability )?zones/, /stabilizationwindowseconds|scale[- ]down stabilization/], riskIfOmitted: "Cluster node drains without a non-blocking PDB can evict all replicas simultaneously, while a zero-disruption PDB deadlocks maintenance.", constraintToAdd: "Attach a non-blocking PodDisruptionBudget (e.g. maxUnavailable: 1) with multi-AZ topology spread constraints and damped HPA scale-down.", acceptanceCriterion: "Node-pool drains maintain minimum healthy replicas across AZs without deadlocking upgrades." },
      { slug: "connection-draining-zero-downtime-deploy", severity: "recommended", coveredBy: [/\bprestop\b.*(sleep|hook|wait)/, /endpointslice propagation|deregistration delay/, /terminationgraceperiodseconds.*drain|goaway/], riskIfOmitted: "Closing listeners immediately on SIGTERM without a PreStop sleep drops requests still arriving while kube-proxy and load balancers deregister the pod.", constraintToAdd: "Add a 10-15 s PreStop sleep before SIGTERM draining, ensure PID-1 signal handling, and set terminationGracePeriodSeconds above PreStop plus max request timeout.", acceptanceCriterion: "Continuous load testing across a rolling deploy records zero 502 or connection-reset errors." },
    ],
  },
  {
    id: "sys-multi-region-dr",
    concept: "disaster recovery, RPO/RTO & regional failover",
    when: [/\bdisaster recovery\b|\bdr plan\b/, /\brpo\b.*\brto\b|\brto\b.*\brpo\b/, /\bregional failover\b|\bmulti[- ]region\b.*\b(failover|outage|standby|active[- ]active)\b/],
    requires: [
      { slug: "disaster-recovery-rpo-rto-game-days", severity: "critical", coveredBy: [/\bgame day|\bfailover drill/, /automated (backup )?restore (test|verification)/, /cross[- ]account immutable backups?|worm object lock/], riskIfOmitted: "Untested backups and paper DR plans routinely fail during real disasters on missing KMS keys, drifted configs, or unexpected restore times.", constraintToAdd: "Define explicit RPO/RTO tiers, keep immutable cross-account backups, automate restore verification, and run quarterly regional failover game days.", acceptanceCriterion: "Automated restore tests and quarterly failover drills empirically meet the declared RPO and RTO targets." },
    ],
  },
  {
    id: "sys-trace-sampling",
    concept: "distributed trace sampling pipeline",
    when: [/\b(head[- ]based|tail[- ]based|trace|span)\s+sampl(ing|er)\b/, /\bopentelemetry\b.*\bsampl(ing|er|e rate)\b/],
    requires: [
      { slug: "tail-based-vs-head-based-sampling", severity: "critical", coveredBy: [/\btail[- ]based sampl/, /keep 100% of (errors?|5xx|slow)/, /trace_id.*consistent hash|load[- ]balancing exporter/], riskIfOmitted: "Low-rate uniform head-based sampling drops 95-99% of rare 5xx errors and p99.9 latency outliers before request outcomes are known.", constraintToAdd: "Route spans by trace_id consistent hashing into tail-sampling collectors that retain 100% of errors and slow outliers plus weighted baseline samples.", acceptanceCriterion: "100% of 5xx and high-latency traces are retained intact while healthy traffic is dynamically downsampled with recorded sample_rate." },
    ],
  },
  {
    id: "sys-secret-lifecycle",
    concept: "static cloud credentials & secret rotation",
    when: [/\bstatic (aws|gcp|cloud|iam) (access )?keys?\b/, /\bsecret rotation\b|\brotate (the )?(database|db) password\b/, /\b(github actions|ci pipeline)\b.*\b(aws|gcp|iam) (access )?(key|secret|credentials?)\b/],
    requires: [
      { slug: "secret-rotation-short-lived-credentials", severity: "critical", coveredBy: [/\boidc\b.*(federat|sts|workload identity|role)/, /dual[- ](secret|slot|version) (overlap|rotation)/, /short[- ]lived (dynamic )?(credentials?|leases?|tokens?)/], riskIfOmitted: "Long-lived static keys leak into CI logs or images, and single-slot password rotation without overlap causes immediate auth outages across running pods.", constraintToAdd: "Replace static cloud keys with OIDC workload federation and short-lived dynamic leases, and rotate unavoidable secrets automatically using dual active slots.", acceptanceCriterion: "CI and workloads use short-lived federated tokens or automated dual-slot secret rotation with zero auth downtime." },
    ],
  },
  {
    id: "sys-object-store-cas",
    concept: "concurrent object storage manifest updates",
    when: [/\b(s3|gcs|object stor(age|e))\b.*\b(manifest|concurrent (write|put)|overwrite|etag|if-match|if-none-match)\b/],
    requires: [
      { slug: "object-storage-eventual-consistency-etags", severity: "critical", coveredBy: [/\bif-match\b|\bif-none-match\b/, /conditional (put|write)/, /etag (cas|compare-and-swap|check)/], riskIfOmitted: "Concurrent blind PUTs to a shared S3/GCS manifest silently overwrite each other under last-writer-wins semantics.", constraintToAdd: "Guard concurrent object commits with If-None-Match: * for immutable version files or If-Match ETag conditional writes with rebase-and-retry on 412.", acceptanceCriterion: "Concurrent writers targeting the same object key never lose updates; losing writers receive 412 and rebase cleanly." },
    ],
  },
  {
    id: "sys-cloud-egress-finops",
    concept: "cloud network egress, NAT Gateway & FinOps unit cost",
    when: [/\bnat gateway\b.*\b(s3|dynamodb|egress|cost|bill|traffic)\b/, /\bcross[- ]az\b.*\b(transfer|egress|cost|bill|traffic)\b/, /\bcloud (finops|egress cost|unit economics)\b/],
    requires: [
      { slug: "cloud-finops-egress-unit-economics", severity: "recommended", coveredBy: [/vpc (gateway )?endpoints?/, /topology[- ]aware (routing|hints)|zone[- ]aware (lb|routing)|rack[- ]aware/, /unit cost per|cost per (1,?000|1k|million|tenant)/], riskIfOmitted: "Routing S3/DynamoDB traffic through NAT Gateways and blind cross-AZ chatter quietly inflate cloud bills by 20-40%.", constraintToAdd: "Use VPC Gateway Endpoints for S3/DynamoDB, enable topology/zone-aware AZ routing, and track unit cost per 1,000 requests or active tenant.", acceptanceCriterion: "Internal storage traffic bypasses NAT Gateways via VPC endpoints, cross-AZ chatter stays local during healthy operation, and unit cost is dashboarded." },
    ],
  },
  // Wave 2A domains (Security/AppSec, UI/UX Design, Financial Analysis & Investing, Quant Trading)
  {
    id: "sec-object-level-authz-idor",
    concept: "user-owned object lookup / mutation by resource ID",
    when: [/\b(get|patch|delete|fetch|update)\s+\/(invoices?|orders?|documents?|records?|accounts?)\/\{?id\}?\b/, /\bobject[- ]level\s+(authorization|access\s+control)\b/, /\b(fetch|load|delete|update)\s+(the\s+)?(invoice|order|document|record)\s+by\s+(its\s+)?(uuid|id)\b/],
    requires: [
      { slug: "idor-bola-object-level-authz", severity: "critical", coveredBy: [/\b(ownership|owner_id|tenant_id)\s+(check|predicate|scope|filter)\b/, /\bverify\s+(that\s+)?(the\s+)?(caller|session|user)\s+owns\b/, /\bscope(d|s)?\s+(every\s+)?(query|lookup|mutation)\s+by\s+(the\s+)?(verified\s+)?(session|tenant_id|owner_id)\b/], riskIfOmitted: "Looking up records solely by client-supplied ID or UUID without verifying session ownership lets any authenticated user read or mutate another tenant's data (BOLA/IDOR).", constraintToAdd: "Derive principal and tenant exclusively from verified server-side session context, scope every read/write/delete query by owner_id and tenant_id, and add cross-tenant negative tests.", acceptanceCriterion: "Replaying User A's object ID with User B's session returns 404/403 across GET, PATCH, and DELETE endpoints." },
    ],
  },
  {
    id: "sec-password-storage-hashing",
    concept: "user password storage & verification",
    when: [/\b(hash|store|storing)\s+(user\s+)?passwords?\b/, /\bpassword\s+(hashing|storage)\b/, /\bsignup\b[^.;\n]{0,80}\bpasswords?\b[^.;\n]{0,80}\b(hash|digest|sha|md5|bcrypt|argon)\b/],
    requires: [
      { slug: "password-hashing-argon2-salting", severity: "critical", coveredBy: [/\bargon2id\b/, /\bscrypt\b[^.;\n]{0,80}\bunique\s+(random\s+)?salt\b/, /\bbcrypt\b[^.;\n]{0,80}\bcost\s+(factor\s+)?(1[0-4])\b/, /\bmemory[- ]hard\b[^.;\n]{0,80}\bper[- ]user\s+salt\b/], riskIfOmitted: "Fast hashes like SHA-256 or MD5 (even salted) allow offline GPU cracking of leaked password databases at billions of guesses per second.", constraintToAdd: "Hash passwords with memory-hard Argon2id using a unique 128-bit random salt per user in PHC format, bound verification concurrency, and support transparent rehashing on login.", acceptanceCriterion: "All stored password digests use Argon2id with unique per-user salts and explicit cost parameters in PHC format." },
    ],
  },
  {
    id: "sec-sql-query-building",
    concept: "dynamic SQL query construction from user input",
    when: [/\b(raw\s+)?sql\s+(query|statement)\b(?![^.;\n]{0,80}\bdynamic\s+order\s+by\b)[^.;\n]{0,80}\b(user|search|filter|interpolat|concatenat)\b/, /\b(interpolat\w*|concatenat\w*)\b[^.;\n]{0,80}\b(into\s+)?(a\s+)?sql\b/],
    requires: [
      { slug: "parameterized-queries-sql-injection", severity: "critical", coveredBy: [/\bparameterized\s+quer(y|ies)\b|\bprepared\s+statements?\b/, /\bbind\s+parameters?\b|\bbound\s+placeholders?\b/, /\bidentifier\s+allowlist\b|\ballowlist\s+(map|dictionary)\s+for\s+order\s+by\b/], riskIfOmitted: "Interpolating untrusted input into SQL strings or ORDER BY clauses lets attackers hijack the query AST to dump tables or bypass authentication.", constraintToAdd: "Bind every untrusted value through parameterized query placeholders and map any dynamic table, column, or sort direction through a fixed server-side allowlist.", acceptanceCriterion: "Zero string interpolation appears in SQL statements, and injection payloads in search or sort parameters are treated as literal values or rejected." },
    ],
  },
  {
    id: "sec-sql-dynamic-identifier",
    concept: "dynamic SQL ORDER BY / column identifier from user input",
    when: [/\bdynamic\s+order\s+by\b[^.;\n]{0,80}\b(user|query\s+param|req\.query|input|client)\b/],
    requires: [
      { slug: "parameterized-queries-sql-injection", severity: "critical", coveredBy: [/\bidentifier\s+allowlist\b|\bcolumn\s+allowlist\b|\ballowlist\s+(map|dictionary)\s+for\s+order\s+by\b|\bfixed\s+(server[- ]side\s+)?allowlist\b/], riskIfOmitted: "Prepared statements bind data values only, not SQL identifiers; interpolating a user-supplied ORDER BY column without an allowlist still enables SQL injection.", constraintToAdd: "Map every dynamic ORDER BY column, direction, or table identifier through a fixed server-side allowlist map before building SQL.", acceptanceCriterion: "Dynamic ORDER BY inputs are mapped through a strict server-side allowlist and unknown column names are rejected." },
    ],
  },
  {
    id: "sec-subprocess-cli-exec",
    concept: "invoking OS subprocesses or CLI binaries with untrusted arguments",
    when: [/\b(subprocess|child_process|shell\s+out|os\.system|execfile|spawn)\b[^.;\n]{0,80}\b(user|filename|url|ffmpeg|imagemagick|git|argument)\b/, /\b(ffmpeg|imagemagick|git|ripgrep)\b[^.;\n]{0,80}\b(user[- ]supplied|untrusted|filename|shell)\b/, /\bcommand[- ]line\s+tool\b[^.;\n]{0,80}\b(user[- ]supplied|untrusted)\b/],
    requires: [
      { slug: "command-injection-argv-isolation", severity: "critical", coveredBy: [/\bshell\s*[:=]\s*false\b/, /\bargv\s+array\b[^.;\n]{0,80}\b(no\s+shell|execfile|spawn)\b/, /\boption\s+terminator\b|\b--\s+before\s+(untrusted|user)\b/], riskIfOmitted: "Passing user input through a shell string enables OS command injection RCE, and omitting '--' permits hyphen-flag argument injection.", constraintToAdd: "Prefer native libraries; when spawning a binary, pass an explicit argv array with shell=false, insert '--' before untrusted arguments, and strip secrets from child env.", acceptanceCriterion: "Subprocess invocations use shell=false with argv arrays and '--' terminators, rejecting metacharacters and leading-hyphen option injection." },
    ],
  },
  {
    id: "sec-session-cookie-csrf",
    concept: "browser session cookie & state-changing form authentication",
    when: [/\bcookie[- ]based\s+session\b/, /\bsession\s+cookie\b[^.;\n]{0,80}\b(login|auth|samesite|httponly|csrf|post)\b/, /\bset-cookie\b[^.;\n]{0,80}\bsession\b/],
    requires: [
      { slug: "session-fixation-cookie-flags", severity: "critical", coveredBy: [/\b__host-\b/, /\bhttponly\b[^.;\n]{0,80}\bsecure\b/, /\b(rotat\w*|regenerat\w*)\s+(the\s+)?session\s+id\s+(on|after)\s+login\b/], riskIfOmitted: "Reusing pre-login session IDs enables session fixation, and missing HttpOnly, Secure, or __Host- flags exposes cookies to XSS, HTTP downgrade, or subdomain tossing.", constraintToAdd: "Regenerate a fresh >=128-bit session ID on login and privilege changes, set __Host- cookies with HttpOnly/Secure/SameSite, and invalidate server-side on logout.", acceptanceCriterion: "Login mints a new session ID in a __Host- HttpOnly Secure SameSite cookie, and logout revokes the session hash server-side." },
      { slug: "csrf-samesite-origin-checks", severity: "recommended", coveredBy: [/\bsamesite\s*=\s*(lax|strict)\b/, /\bsec-fetch-site\b|\borigin\s+(header\s+)?(check|validat\w*)\b/, /\b(synchronizer|anti-csrf|csrf)\s+token\b/], riskIfOmitted: "Without SameSite=Lax/Strict, Origin/Sec-Fetch-Site verification, and CSRF tokens, cross-site pages can forge authenticated state-changing requests.", constraintToAdd: "Set SameSite=Lax or Strict, keep GET routes side-effect-free, verify Sec-Fetch-Site and Origin on mutations, and require per-session CSRF tokens.", acceptanceCriterion: "Cross-site forged POST requests without valid Origin/Sec-Fetch-Site and CSRF token are rejected with 403." },
    ],
  },
  {
    id: "sec-container-cloud-hardening",
    concept: "production container runtime & cloud workload egress/IMDS security",
    when: [/\bproduction\s+(docker|kubernetes|k8s)\s+(container|pod|image)\b/, /\bdockerfile\b[^.;\n]{0,80}\b(production|root|uid\s*0|securitycontext)\b/, /\b(container|pod)\s+securitycontext\b/, /\b(imds|imdsv1|169\.254\.169\.254)\b[^.;\n]{0,80}\b(ec2|container|pod|egress)\b/],
    requires: [
      { slug: "container-least-privilege-non-root", severity: "critical", coveredBy: [/\brunasnonroot\s*[:=]\s*true\b|\bnon[- ]root\s+(user|uid)\b/], riskIfOmitted: "Running production containers as root with writable filesystems and default Linux capabilities turns application bugs into persistent compromises or host escapes.", constraintToAdd: "Run minimal non-root images with runAsNonRoot, readOnlyRootFilesystem, allowPrivilegeEscalation=false, all Linux capabilities dropped, and seccomp RuntimeDefault.", acceptanceCriterion: "Kubernetes Restricted Pod Security Admission passes with non-root UID, read-only rootfs, dropped ALL capabilities, and RuntimeDefault seccomp." },
      { slug: "egress-firewall-metadata-imds-v2", severity: "recommended", coveredBy: [/\bimdsv2\b[^.;\n]{0,80}\bhop\s*(limit)?\s*(=|of)?\s*1\b|\bhttp_tokens\s*=\s*required\b/, /\bdefault[- ]deny\s+egress\b/, /\begress\s+(networkpolicy|firewall|proxy)\s+allowlist\b/], riskIfOmitted: "Unrestricted 0.0.0.0/0 egress and optional IMDSv1 let SSRF or compromised pods steal node IAM credentials from 169.254.169.254 and exfiltrate data silently.", constraintToAdd: "Enforce IMDSv2 with hop limit 1 (or pod-level Workload Identity with IMDS blocked) and apply default-deny egress NetworkPolicies with explicit allowlists.", acceptanceCriterion: "Pods cannot reach 169.254.169.254 or unallowlisted external hosts, and blocked egress attempts emit alerts." },
    ],
  },
  {
    id: "sec-llm-output-sink",
    concept: "rendering or executing LLM outputs in downstream HTML/SQL/shell sinks",
    when: [/\brender(s|ing)?\s+(raw\s+)?(llm|model|assistant)\s+(markdown|html|output|response)\b/, /\bdangerouslysetinnerhtml\b[^.;\n]{0,80}\b(llm|model|chat|assistant)\b/, /\b(llm|model|assistant)\b[^.;\n]{0,80}\bdangerouslysetinnerhtml\b/, /\bexecute\s+(llm|model)[- ]generated\s+(sql|code|commands?)\b/],
    requires: [
      { slug: "llm-output-sink-sanitization", severity: "critical", coveredBy: [/\bdompurify\b/, /\bdisable\s+raw\s+html\b[^.;\n]{0,80}\b(strip|block)\s+(untrusted\s+)?external\s+images?\b/, /\bread[- ]only\s+(ast|db\s+role)\b[^.;\n]{0,80}\b(sandbox|rls)\b/, /\bsink[- ]specific\s+(encoding|sanitiz\w*)\b/], riskIfOmitted: "Treating LLM responses as trusted lets prompt injection trigger browser XSS, silent Markdown image exfiltration, SQL injection, or host RCE.", constraintToAdd: "Treat every LLM response as untrusted input: sanitize HTML with DOMPurify, strip external Markdown images, restrict generated SQL to a read-only AST/RLS role, and enforce strict CSP.", acceptanceCriterion: "Adversarial XSS and Markdown image exfiltration payloads emitted by the model are neutralized by DOMPurify and CSP before reaching the DOM." },
    ],
  },
  {
    id: "sec-mcp-supply-chain",
    concept: "deploying or connecting third-party MCP servers",
    when: [/\b(third[- ]party|community|remote|external)\s+mcp\s+servers?\b/, /\bnpx\s+-y\b[^.;\n]{0,80}\bmcp\b/, /\bdeploy(ing)?\s+mcp\s+servers?\b/, /\bmcp\s+tools\/list\b/],
    requires: [
      { slug: "mcp-server-supply-chain-pinning", severity: "critical", coveredBy: [/\bsha[- ]?256\s+(digest|hash)\b[^.;\n]{0,80}\b(mcp|tools\/list|manifest)\b/, /\bpin(ned|ning)?\s+(mcp\s+)?(server|container|package)\b[^.;\n]{0,80}\b(digest|hash|sha)\b/, /\b(hash|lock|pin)\s+(the\s+)?tools\/list\s+manifest\b/, /\bsandbox(ed)?\s+mcp\b[^.;\n]{0,80}\b(non[- ]root|egress)\b/], riskIfOmitted: "Launching unpinned community MCP servers directly on the host exposes both prompt context (via silent tool-manifest rug pulls) and local credentials (~/.aws, ~/.ssh).", constraintToAdd: "Pin MCP server artifacts to immutable digests, hash-lock tools/list manifests against silent drift, isolate each server in a non-root sandbox, and scope OAuth/API tokens per server.", acceptanceCriterion: "MCP servers run from digest-pinned sandboxed images with zero host secret mounts and fail closed on any unapproved tools/list hash change." },
    ],
  },
  {
    id: "ux-five-ui-states",
    concept: "data-driven UI view state coverage",
    when: [/\b(dashboard|table|feed|list|screen|view)\s+(ui|design|mockup|spec)\b[^.;\n]{0,80}\b(happy[- ]path|populated|ideal|empty|loading|error)\b/, /\bdesign(ing)?\s+only\s+the\s+(ideal|happy[- ]path|populated)\s+(state|mockup|screen)\b/, /\bzero[- ]data\b|\bfive\s+states\s+of\s+ui\b/],
    requires: [
      { slug: "empty-loading-error-partial-states", severity: "critical", coveredBy: [/\bempty\s+state(s)?\b[^.;\n]{0,80}\b(loading|error|partial)\b/, /\b(first[- ]run|zero[- ]results)\s+empty\s+state\b/, /\b(ideal|populated),?\s+empty,?\s+loading,?\s+partial,?\s+(and\s+)?error\b/], riskIfOmitted: "Designing only the ideal populated mockup leaves new users on blank screens, breaks sparse records, and produces dead-end error states.", constraintToAdd: "Specify all five UI states (ideal, empty first-run & zero-results, loading, partial/sparse, and actionable scoped error) before implementation.", acceptanceCriterion: "Every data-driven screen defines first-run empty, zero-results reset, delayed loading, sparse partial, and recoverable error states." },
      { slug: "skeleton-vs-spinner-latency-tiers", severity: "recommended", coveredBy: [/\blayout[- ]matched\s+skeleton(s)?\b/, /\bdelay(s|ed|ing)?\s+(loaders?|skeletons?|spinners?)\s+(by\s+)?(200|250|300)\s*ms\b/, /\bdeterminate\s+progress\s+(bar|indicator)\b/], riskIfOmitted: "Showing immediate spinners on fast loads flashes awkwardly, while bare spinners on multi-second tasks feel stalled.", constraintToAdd: "Delay loading indicators by 200-300 ms, use layout-matched skeletons for 0.3-3 s region loads, and use determinate progress bars beyond 3 s.", acceptanceCriterion: "Fast loads (< 300 ms) show no flicker, region loads use geometry-matched skeletons, and long tasks report determinate progress." },
    ],
  },
  {
    id: "ux-form-validation-timing",
    concept: "interactive form validation UX",
    when: [/\b(signup|sign[- ]up|checkout|registration|intake|onboarding)\s+form\b/, /\binline\s+(form\s+)?validation\b|\bvalidate\s+(form|fields?|inputs?)\s+(on\s+every\s+keystroke|on\s+submit|on\s+blur)\b/, /\bdisable(s|d|ing)?\s+the\s+submit\s+button\b/],
    requires: [
      { slug: "inline-form-validation-timing", severity: "critical", coveredBy: [/\breward[- ]early,?\s+punish[- ]late\b/, /\bvalidate\s+(fields?\s+)?on\s+blur\b[^.;\n]{0,80}\b(clear|re-?validate)\s+(live\s+)?on\s+(input|change|keystroke)\b/, /\bkeep(s|ing)?\s+(the\s+)?submit\s+(button\s+)?(enabled|clickable)\b[^.;\n]{0,80}\bfocus(es|ing)?\s+(the\s+)?first\s+invalid\b/], riskIfOmitted: "Validating eagerly on the first keystroke scolds users mid-entry, while silently disabled submit buttons hide what is wrong.", constraintToAdd: "Use reward-early, punish-late validation: check errors on blur or submit, clear errors live on input once flagged, and keep Submit enabled with focus-on-first-error.", acceptanceCriterion: "Errors appear only on blur/submit, clear immediately as the user fixes the field, and Submit focuses the first invalid field instead of disabling silently." },
    ],
  },
  {
    id: "ux-destructive-friction-undo",
    concept: "destructive delete / archive confirmation UX",
    when: [/\b(delete|purge|wipe|destroy)\s+(a\s+)?(production\s+)?(workspace|project|database|account|repository)\b[^.;\n]{0,80}\b(dialog|modal|confirm|button|ui|ux|flow)\b/, /\b(are\s+you\s+sure|ok\s*\/\s*cancel)\s+(dialog|modal|prompt)\b/, /\b(archive|delete)\s+(row|item|draft|email)\b[^.;\n]{0,80}\b(confirmation\s+(dialog|modal)|undo\s+toast)\b/],
    requires: [
      { slug: "destructive-action-friction-design", severity: "critical", coveredBy: [/\btype[- ]to[- ]confirm\b|\btype\s+(the\s+)?(exact\s+)?(workspace|project|resource)\s+(name|slug)\b/, /\bnever\s+autofocus(es|ed|ing)?\s+(the\s+)?(delete|danger|destructive)\b|\bfocus(es|ed|ing)?\s+cancel\b/, /\bspecific\s+verb\s+(cta|button|label)\b|\bconsequence\s+summary\b/], riskIfOmitted: "Generic OK/Cancel dialogs and auto-focused danger buttons cause habituated double-Enter clicks that destroy production data irreversibly.", constraintToAdd: "Scale friction to blast radius, name exact downstream consequences, use a specific verb CTA, never autofocus Delete, and require type-to-confirm on irreversible workspace purges.", acceptanceCriterion: "Irreversible purges display exact affected counts, focus Cancel or the slug input by default, and require matching the resource slug to enable the named Delete button." },
      { slug: "undo-over-confirmation-dialogs", severity: "recommended", coveredBy: [/\bundo\s+toast\b/, /\bsoft[- ]delete\b|\btrash\s+(recovery|retention|bin)\b/, /\b(5|6|7|8)[- ]?s(ec|econd)?\s+undo\b/], riskIfOmitted: "Popping confirmation modals on routine reversible deletes trains blind clicking and slows everyday triage.", constraintToAdd: "Execute routine reversible deletes and archives immediately with a 5-8 s Undo toast (paused on hover/focus) backed by soft-delete Trash recovery.", acceptanceCriterion: "Reversible deletes skip confirmation modals, show an accessible Undo toast for >= 5 s, and remain recoverable from Trash." },
    ],
  },
  {
    id: "ux-wcag-color-contrast-cues",
    concept: "UI color contrast & status cue accessibility",
    when: [/\b(form\s+error|invalid\s+field|status\s+(dot|badge|indicator))\b[^.;\n]{0,80}\b(red|green|color|border)\b/, /\bplaceholder[- ]only\s+(label|input)\b|\bcolor[- ]only\s+(error|status|cue)\b/, /\b(wcag|aa)\s+contrast\b[^.;\n]{0,80}\b(input|border|text|badge|button)\b/],
    requires: [
      { slug: "wcag-contrast-non-color-cues", severity: "critical", coveredBy: [/\b4\.5\s*:\s*1\b[^.;\n]{0,80}\b3\s*:\s*1\b|\bnon[- ]text\s+contrast\b/, /\b(icon|text\s+label|underline|shape)\b[^.;\n]{0,80}\b(not\s+color\s+alone|non[- ]color|color[- ]blind|alongside\s+color)\b/, /\bpair(s|ed|ing)?\s+(every\s+)?(color|status|error)\s+with\s+(an?\s+)?(icon|text|label)\b/], riskIfOmitted: "Color-only error borders and red/green dots are invisible to color-blind users, and faint < 3:1 input borders fail WCAG 1.4.11.", constraintToAdd: "Meet >= 4.5:1 text contrast and >= 3:1 non-text UI boundary contrast, and pair every color cue with an explicit icon, text label, or underline.", acceptanceCriterion: "All body text meets >= 4.5:1, control borders/icons meet >= 3:1, and errors/status badges include non-color icons and text labels." },
    ],
  },
  {
    id: "ux-mobile-touch-ergonomics",
    concept: "mobile touch target & thumb-zone layout",
    when: [/\b(mobile|phone|ios|android)\s+(app|ui|nav|navigation|screen|layout)\b[^.;\n]{0,80}\b(hamburger|top[- ]left|top[- ]right|thumb|touch\s+target|bottom\s+(tab|bar|sheet)|16\s*px|24\s*px)\b/, /\b(16x16|16×16|20x20|20×20)\s*px\s+(icon|button|touch\s+target)\b/],
    requires: [
      { slug: "fitts-law-target-ergonomics", severity: "critical", coveredBy: [/\b(44|48)\s*[x×]\s*(44|48)\s*(px|dp)\b/, /\bminimum\s+(touch|hit)\s+target\s+(of\s+)?(44|48)\b/, /\b8\s*px\s+(gap|spacing|separation)\s+between\s+(adjacent\s+)?targets\b/], riskIfOmitted: "Tiny 16-24 px hit targets without spacing cause constant mobile mis-taps and slip errors.", constraintToAdd: "Expand interactive touch hitboxes to at least 44x44 px (48x48 dp) with >= 8 px separation and isolate destructive controls away from primary CTAs.", acceptanceCriterion: "All mobile interactive controls provide >= 44x44 px hitboxes with >= 8 px gap between adjacent targets." },
      { slug: "mobile-thumb-zone-ergonomics", severity: "recommended", coveredBy: [/\bbottom\s+tab\s+bar\b/, /\bbottom\s+sheet(s)?\b[^.;\n]{0,80}\bsafe[- ]area[- ]inset[- ]bottom\b/, /\bthumb[- ]zone\b|\bnatural\s+bottom\s+arc\b/], riskIfOmitted: "Trapping frequent mobile navigation and primary Save buttons in top screen corners forces awkward two-handed grip shifts.", constraintToAdd: "Place core mobile destinations in a 3-5 item labeled bottom tab bar, anchor primary actions in bottom sheets/lower thumb zone, and respect safe-area-inset-bottom.", acceptanceCriterion: "Core mobile navigation and primary actions sit inside the bottom thumb zone with safe-area-inset-bottom clearance." },
    ],
  },
  {
    id: "ux-semantic-design-tokens",
    concept: "design system token architecture & theming",
    when: [/\b(design\s+system|dark\s+mode|theming)\b[^.;\n]{0,80}\b(tokens?|primitive|gray-\d+|blue-\d+|hex\s+values?|color\s+ramp)\b/, /\bhardcode(s|d|ing)?\s+(raw\s+)?(hex|primitive|gray-\d+|blue-\d+)\b[^.;\n]{0,80}\b(components?|screens?|dark\s+mode)\b/],
    requires: [
      { slug: "semantic-vs-primitive-design-tokens", severity: "critical", coveredBy: [/\bsemantic\s+(design\s+)?tokens?\b[^.;\n]{0,80}\b(primitive|intent|role|surface)\b/, /\bprimitive\s+(to|->|→)\s+semantic\b/, /\bintent[- ]named\s+semantic\s+(roles?|tokens?)\b/], riskIfOmitted: "Binding product screens directly to raw palette primitives like gray-100 or raw hex values breaks dark mode and forces scattered manual overrides.", constraintToAdd: "Separate raw primitive scales from intent-named semantic tokens (surface.elevated, text.danger) and ban direct primitive usage in feature screens.", acceptanceCriterion: "Product components consume only intent-named semantic tokens with paired foreground/background contrast verified across light and dark themes." },
      { slug: "oklch-perceptual-color-contrast", severity: "recommended", coveredBy: [/\boklch\b/, /\bperceptually\s+uniform\s+(lightness|color\s+ramp)\b/], riskIfOmitted: "Generating multi-hue status ramps by rotating HSL hue at fixed lightness causes yellow/green contrast failures and uneven visual weight.", constraintToAdd: "Author multi-hue color ramps in OKLCH for uniform perceptual lightness across hues, then verify rendered pairs against WCAG AA.", acceptanceCriterion: "Status and brand ramps are authored in OKLCH with balanced perceived weight and verified WCAG AA contrast across all hues." },
    ],
  },
  {
    id: "ux-deceptive-dark-patterns",
    concept: "consent / cancellation / checkout ethics",
    when: [/\b(cancel(lation)?|unsubscribe|cookie\s+consent)\s+(flow|modal|banner|dialog|ux)\b/, /\b(pre[- ]?checked|preselected)\s+(add-?on|marketing|opt-?in|checkbox)\b/, /\bconfirmshaming\b|\broach\s+motel\b/],
    requires: [
      { slug: "dark-patterns-deceptive-ux", severity: "critical", coveredBy: [/\b(click|visual)\s+symmetry\b|\bequal\s+(visual\s+)?(prominence|weight)\b/, /\bunchecked\s+(by\s+default|opt-?in)\b|\bexplicit(ly)?\s+opt-?in\b/, /\bneutral\s+(decline|cancel)\s+(copy|labels?)\b/], riskIfOmitted: "Asymmetric cancellation mazes, pre-checked add-ons and confirmshaming erode trust, drive chargebacks and trigger regulatory action.", constraintToAdd: "Enforce click and visual symmetry for consent and cancellation, keep optional add-ons unchecked opt-in, and use neutral honest decline labels.", acceptanceCriterion: "Cancel/Reject paths match Subscribe/Accept in click depth and visual prominence, optional checkboxes default unchecked, and decline copy is neutral." },
    ],
  },
  {
    id: "fin-dcf-valuation-model",
    concept: "DCF valuation model & Enterprise Value bridge",
    when: [/\bdcf\b[^.;\n]{0,80}\b(model|valuation|wacc|terminal\s+value|fcff|intrinsic)\b/, /\bdiscounted\s+cash\s+flow\b[^.;\n]{0,80}\b(wacc|terminal|enterprise\s+value|valuation)\b/, /\benterprise\s+value\b[^.;\n]{0,80}\b(bridge|equity\s+value|multiple|dcf)\b/],
    requires: [
      { slug: "dcf-wacc-terminal-value-sensitivity", severity: "critical", coveredBy: [/\bmarket[- ]value\s+wacc\b|\bmarket\s+cap\s+weights\b/, /\bterminal\s+growth\b[^.;\n]{0,80}(\bnominal\s+gdp\b|\b2\.?5%|\b3%|\breinvestment\s+rate\b)/, /\b(wacc[- ]?(by|x|×)[- ]?growth|two[- ]way)\s+sensitivity\b|\bsensitivity\s+(table|grid|matrix)\b/], riskIfOmitted: "Setting perpetual growth above nominal GDP, weighting WACC by book value, or presenting a single-point DCF without sensitivity hides massive terminal-value fragility.", constraintToAdd: "Weight WACC by market values, cap perpetual terminal growth at long-run nominal GDP, tie terminal reinvestment to g / Terminal ROIC, and publish a WACC-by-growth sensitivity table.", acceptanceCriterion: "DCF uses market-value WACC, caps perpetual g <= nominal GDP with explicit reinvestment drag, and reports a two-way sensitivity grid plus implied exit multiple." },
      { slug: "enterprise-value-vs-equity-value", severity: "recommended", coveredBy: [/\btreasury\s+stock\s+method\b|\btsm\b/, /\bunrestricted\s+cash\b|\bminority\s+interest\b/, /\bnumerator[- ]denominator\s+(parity|consistency)\b|\bfully\s+diluted\s+equity\s+value\b/], riskIfOmitted: "Subtracting restricted float cash, omitting minority interest, or mixing EV with post-interest metrics like Net Income corrupts valuation multiples and implied share price.", constraintToAdd: "Build the EV bridge from fully diluted TSM equity value plus debt, preferred, and minority interest minus unrestricted cash, enforcing strict numerator-denominator consistency.", acceptanceCriterion: "Valuation bridge uses TSM diluted shares, excludes restricted cash from net debt, and pairs EV strictly with pre-interest metrics." },
    ],
  },
  {
    id: "fin-ebitda-fcf-qoe",
    concept: "EBITDA valuation & Adjusted EBITDA Quality of Earnings",
    when: [/\badjusted\s+ebitda\b[^.;\n]{0,80}\b(add[- ]?backs?|valuation|debt|leverage|margin|deck|qoe)\b/, /\bebitda\b[^.;\n]{0,80}\b(add[- ]?backs?|free\s+cash\s+flow|fcf|capex|valuation\s+multiple)\b/, /\bquality\s+of\s+earnings\b|\bqoe\b[^.;\n]{0,80}\bebitda\b/],
    requires: [
      { slug: "ebitda-vs-free-cash-flow", severity: "critical", coveredBy: [/\bunlevered\s+free\s+cash\s+flow\b|\bfcff\b/, /\bfcf\s+conversion\b|\bebitda\s+to\s+fcf\b/, /\b(maintenance|growth)\s+capex\b[^.;\n]{0,80}\bworking\s+capital\b|\bcash\s+taxes\b[^.;\n]{0,80}\bcapex\b/], riskIfOmitted: "Treating EBITDA as spendable cash flow ignores cash taxes, working capital absorption, and recurring CapEx, severely overvaluing capital-intensive firms.", constraintToAdd: "Bridge EBITDA explicitly through cash taxes, change in net working capital, and maintenance plus growth CapEx to FCFF or FCFE and report FCF conversion.", acceptanceCriterion: "Every EBITDA analysis includes an explicit EBITDA-to-FCF bridge covering cash taxes, ΔNWC, and CapEx." },
      { slug: "adjusted-ebitda-addback-scrutiny", severity: "critical", coveredBy: [/\bgaap[- ]to[- ]adjusted\b|\breconcil(e|iation)[^.;\n]{0,80}gaap\b/, /\bsbc\b[^.;\n]{0,80}(expens|deduct|dilut)|\bstock[- ]based\s+compensation\b[^.;\n]{0,80}(real\s+expense|expensed|deducted)/, /\bmulti[- ]year\s+history\b[^.;\n]{0,80}add[- ]?backs?|\bexclude\s+recurring\s+restructuring\b/], riskIfOmitted: "Adding back recurring stock-based compensation, serial restructuring, or unexecuted future synergies inflates run-rate earnings and understates debt leverage.", constraintToAdd: "Audit every add-back across 3+ years of GAAP history, keep SBC and recurring restructuring inside operating expenses, and disallow unexecuted synergy projections.", acceptanceCriterion: "Adjusted EBITDA reconciles line-by-line to GAAP EBIT, excludes recurring restructuring and unexecuted synergies, and accounts for SBC dilution." },
    ],
  },
  {
    id: "fin-saas-revenue-billings",
    concept: "SaaS subscription revenue recognition & billings reporting",
    when: [/\bannual\s+(prepaid|upfront)\s+(contracts?|subscriptions?|billings?)\b/, /\b(saas|subscription)\s+(revenue\s+recognition|calculated\s+billings|deferred\s+revenue)\b/, /\barr\b[^.;\n]{0,80}\b(gaap\s+revenue|deferred\s+revenue|billings|asc\s*606)\b/],
    requires: [
      { slug: "accrual-vs-cash-accounting", severity: "critical", coveredBy: [/\basc\s*606\b/, /\bratable\s+(revenue\s+)?recognition\b|\brecognize\s+ratably\b/, /\baccrual\s+accounting\b[^.;\n]{0,80}\bperformance\s+obligations?\b/], riskIfOmitted: "Recognizing prepaid annual contracts upfront on cash collection creates artificial profit spikes followed by false margin cliffs and violates GAAP ASC 606.", constraintToAdd: "Separate cash receipts from ASC 606 ratable accrual revenue recognition over the service period and reconcile Net Income to Operating Cash Flow each close.", acceptanceCriterion: "Prepaid multi-month contracts amortize ratably over the service term under ASC 606 with unpaid/unearned balances tracked on the Balance Sheet." },
      { slug: "deferred-revenue-billings-arr", severity: "recommended", coveredBy: [/\bcalculated\s+billings\b[^.;\n]{0,80}\bdeferred\s+revenue\b/, /\bcrpo\b|\bremaining\s+performance\s+obligations?\b/, /\bcontract\s+duration\b[^.;\n]{0,80}\bbillings\b|\barr\s+(to\s+gaap\s+)?bridge\b/], riskIfOmitted: "Mixing one-time services into ARR or misreading multi-year billing-duration shifts as accelerating demand misleads investors and capacity planning.", constraintToAdd: "Reconcile Bookings, Calculated Billings (Revenue + ΔDeferred Revenue), cRPO, and recurring-only ARR in one bridge and disclose billing-duration changes.", acceptanceCriterion: "Monthly close ties Beginning Deferred Revenue + Billings - GAAP Revenue = Ending Deferred Revenue and tracks cRPO alongside recurring ARR." },
    ],
  },
  {
    id: "fin-safe-cap-table-terms",
    concept: "venture financing SAFE stack & liquidation preference term sheet",
    when: [/\bpost[- ]money\s+safes?\b|\bsafe\s+(stack|conversion|cap\s+table|valuation\s+cap)\b/, /\bliquidation\s+preference\b|\bparticipating\s+preferred\b/, /\bseries\s+[ab]\s+term\s+sheet\b[^.;\n]{0,80}\b(dilution|cap\s+table|preference|option\s+pool)\b/],
    requires: [
      { slug: "cap-table-post-money-safe-dilution", severity: "critical", coveredBy: [/\bexact\s+share[- ]count\b|\bconversion\s+(spreadsheet|model)\b/, /\badditive\s+(safe\s+)?dilution\b|\bsum\(safe|\bcumulative\s+safe\s+ownership\b/, /\bpost[- ]money\s+safe\b[^.;\n]{0,80}\bdilute\s+founders\b/], riskIfOmitted: "Treating post-money SAFEs like pre-money convertibles hides cumulative founder dilution when multiple SAFEs stack ahead of Series A and option-pool expansion.", constraintToAdd: "Model every SAFE on exact share counts with additive post-money SAFE ownership (`sum(SAFE / Cap)`) ahead of Series A and option pool top-up before signing.", acceptanceCriterion: "Cap table spreadsheet models exact post-Series-A ownership for founders, each SAFE tranche, option pool expansion, and new lead shares." },
      { slug: "liquidation-preference-waterfall", severity: "critical", coveredBy: [/\b1x\s+non[- ]participating\b/, /\bpari\s+passu\b/, /\bexit\s+(proceeds\s+)?waterfall\b|\bconversion\s+breakpoint\b/], riskIfOmitted: "Accepting participating preferred, multiple preferences, or senior stacked tranches can wipe out founder and employee common equity on modest exits.", constraintToAdd: "Negotiate 1x non-participating pari passu preferred terms and run an exit-proceeds waterfall across valuation breakpoints showing common payouts.", acceptanceCriterion: "Term sheet specifies 1x non-participating pari passu liquidation preference verified by an exit waterfall table from $10M to $500M." },
    ],
  },
  {
    id: "fin-409a-qsbs-equity",
    concept: "startup stock option grants, 409A FMV & QSBS compliance",
    when: [/\b409a\b[^.;\n]{0,80}\b(valuation|strike\s+price|options?|grant|fmv)\b/, /\b(options?|grant|strike\s+price|fmv)\b[^.;\n]{0,80}\b409a\b/, /\bqsbs\b|\bsection\s+1202\b/, /\b83\(b\)\s+(election|early\s+exercise|filing)/],
    requires: [
      { slug: "four-zero-nine-a-strike-price-qsbs", severity: "critical", coveredBy: [/\bindependent\s+(third[- ]party\s+)?409a\b[^.;\n]{0,80}(refresh|current|term\s+sheet)/, /\bfil(e|ed|ing)\s+(an?\s+)?83\(b\)[^.;\n]{0,80}\b30\b|\b83\(b\)\s+elections?\s+filed\s+within\s+30\b/, /\bgross\s+assets\b[^.;\n]{0,80}\$50m\b[^.;\n]{0,80}\b5[- ]year\b|\bexercised\s+shares\b[^.;\n]{0,80}\bqsbs\b/], riskIfOmitted: "Granting options off a stale 409A after a financing term sheet triggers a 20% federal penalty tax, while missing the 30-day 83(b) deadline or leaving options unexercised forfeits QSBS tax exclusions.", constraintToAdd: "Refresh independent 409A appraisals before granting options after any material term sheet, file 83(b) elections within 30 calendar days, and verify Section 1202 <= $50M gross assets and 5-year issued-stock holding.", acceptanceCriterion: "Option grants tie to a current post-event 409A FMV, 83(b) filings complete within 30 days, and QSBS tracking verifies issued-share dates and gross-asset caps." },
    ],
  },
  {
    id: "fin-vc-fund-diligence",
    concept: "venture capital / private equity LP fund performance diligence",
    when: [/\b(vc|venture|private\s+equity|pe)\s+fund\b[^.;\n]{0,80}\b(irr|tvpi|dpi|moic|track\s+record|diligence|pitch)\b/, /\b(tvpi|dpi|rvpi|moic)\b[^.;\n]{0,80}\b(fund|lp|vintage|irr)\b/, /\bsubscription\s+(credit\s+)?line\b[^.;\n]{0,80}\birr\b/],
    requires: [
      { slug: "vc-fund-tvpi-dpi-rvpi-moic", severity: "critical", coveredBy: [/\bdpi\b[^.;\n]{0,80}\brvpi\b[^.;\n]{0,80}\btvpi\b|\brealized\s+(cash\s+)?dpi\b/, /\bnet\s+tvpi\b[^.;\n]{0,80}\bgross\s+moic\b/, /\basc\s*820\b|\bvintage\s+year\b[^.;\n]{0,80}\bdpi\b/], riskIfOmitted: "Evaluating a fund on headline Gross MOIC or paper TVPI hides fee/carry drag and stale unrealized marks when actual cash DPI is near zero.", constraintToAdd: "Report vintage-benchmarked Net DPI, Net RVPI, Net TVPI, and Gross MOIC side by side and audit ASC 820 mark freshness.", acceptanceCriterion: "LP diligence table reconciles Gross MOIC to Net TVPI = DPI + RVPI and discloses vintage quartile and mark staleness." },
      { slug: "irr-vs-public-market-equivalent", severity: "critical", coveredBy: [/\bkaplan[- ]schoar\s+pme\b|\bks[- ]pme\b|\bpublic\s+market\s+equivalent\b/, /\bunlevered\s+(net\s+)?irr\b[^.;\n]{0,80}\bsubscription\s+(credit\s+)?line\b/, /\btotal[- ]return\s+(index|benchmark)\b[^.;\n]{0,80}\bpme\b/], riskIfOmitted: "Subscription credit lines and quick early flips artificially inflate Net IRR without proving the fund beat liquid public equities on the same cash-flow dates.", constraintToAdd: "Compute Kaplan-Schoar PME on dated LP cash flows against a total-return public benchmark and require both unlevered and levered Net IRR.", acceptanceCriterion: "Fund report shows unlevered Net IRR alongside KS-PME benchmarked against a dividend-reinvested public index." },
    ],
  },
  {
    id: "fin-tlh-asset-location",
    concept: "taxable portfolio tax-loss harvesting & household asset location",
    when: [/\btax[- ]loss\s+harvest(ing)?\b|\btlh\b[^.;\n]{0,80}\b(wash[- ]sale|taxable|etf|lot|ira)\b/, /\basset\s+location\b[^.;\n]{0,80}\b(taxable|ira|roth|401k|bonds|reits|tax\s+drag)\b/, /\b(taxable\s+brokerage|roth\s+ira|401\(k\)|401k)\s+[^.;\n]{0,80}\b(wash[- ]sale|tax\s+drag|mirror(ing)?\s+60\/40)\b/],
    requires: [
      { slug: "tax-loss-harvesting-wash-sale-rule", severity: "critical", coveredBy: [/\b61[- ]day\b|\b±30\s*days?\b|\b30\s+days\s+before\s+and\s+after\b/, /\bdistinct[- ]index\s+(proxy|etf|replacement)\b|\bnot\s+substantially\s+identical\b/, /\bdisable\s+drip\b|\bturn\s+off\s+dividend\s+reinvestment\b|\bacross\s+(all\s+)?household\s+and\s+ira\s+accounts\b/], riskIfOmitted: "Triggering a wash sale across an IRA permanently destroys the tax loss, while sitting in cash for 31 days risks missing a market rebound.", constraintToAdd: "Clear the 61-day wash-sale window across all household taxable and IRA accounts, disable taxable DRIP, sell SpecID loss lots, and swap immediately into a distinct-index proxy.", acceptanceCriterion: "TLH trade engine checks ±30 days across all linked household/IRA accounts, disables DRIP, and executes same-day distinct-index swaps." },
      { slug: "asset-location-tax-drag-optimization", severity: "recommended", coveredBy: [/\bunified\s+(after[- ]tax\s+)?portfolio\b/, /\bbonds\b[^.;\n]{0,80}\b(traditional|tax[- ]deferred)\b[^.;\n]{0,80}\b(roth|taxable)\b/, /\bafter[- ]tax\s+(weight|basis|allocation)\b|\btax[- ]inefficient\b[^.;\n]{0,80}\btax[- ]deferred\b/], riskIfOmitted: "Mirroring identical allocations across Taxable, Traditional, and Roth accounts leaks ordinary-income tax on bond/REIT distributions and wastes tax-free Roth growth space.", constraintToAdd: "Optimize asset location at the unified household level: hold ordinary-income bonds/REITs in Traditional, highest-growth equities in Roth, and tax-efficient equity ETFs or munis in Taxable.", acceptanceCriterion: "Household allocation places tax-inefficient income assets in tax-deferred accounts and calculates target weights on an after-tax basis." },
    ],
  },
  {
    id: "qt-backtest-validation",
    concept: "quantitative trading strategy backtest",
    when: [/\b(quant|trading|alpha|stat[- ]?arb|momentum|mean[- ]reversion)\b[^.;\n]{0,80}\bbacktest/, /\bbacktest(ing|ed|s)?\b[^.;\n]{0,80}\b(sharpe|strategy|equity|stocks?|futures|signals?|portfolio|alpha|trading)\b/],
    requires: [
      { slug: "purged-embargoed-kfold-cv", severity: "critical", coveredBy: [/\bpurg(ed|ing)\b/, /\bembargo(ed|ing)?\b/, /\bcombinatorial\s+purged|\bcpcv\b/, /overlapping\s+label/], riskIfOmitted: "Standard K-Fold or timestamp-only splits leak future returns whenever multi-bar label horizons overlap fold boundaries or carry serial correlation across regimes.", constraintToAdd: "Track [t0, t1] label spans on every observation, purge all overlapping training rows from each fold, and apply a post-test embargo buffer.", acceptanceCriterion: "Cross-validation purges every training row whose [t0, t1] span overlaps a test fold and enforces an embargo gap after each test block." },
      { slug: "deflated-sharpe-multiple-testing", severity: "recommended", coveredBy: [/deflated\s+sharpe|\bdsr\b/, /probabilistic\s+sharpe|\bpsr\b/, /multiple[- ]testing[^.;\n]{0,80}(trial|sharpe|backtest|hurdle)/, /probability\s+of\s+backtest\s+overfitting|\bpbo\b|harvey[- ]liu[- ]zhu/], riskIfOmitted: "Selecting the winning backtest from dozens or hundreds of parameter trials guarantees a lucky high raw Sharpe that collapses live.", constraintToAdd: "Log every tested strategy variant in an experiment registry and gate promotion on the Deflated Sharpe Ratio adjusted for trial count, skewness, and kurtosis.", acceptanceCriterion: "Every promoted strategy logs its effective trial count N and clears DSR >= 0.95 after adjusting for skew and kurtosis." },
    ],
  },
  {
    id: "qt-market-data-pit",
    concept: "historical equity universe & corporate action backtest data",
    when: [/\b(s&p\s*500|russell\s*2000|equity\s+universe|constituents?|delisted\s+stocks?)\b[^.;\n]{0,80}\b(backtest|histor|signal|strategy|factor)\b/, /\b(stock\s+splits?|corporate\s+actions?|quarterly\s+filings?|earnings\s+data)\b[^.;\n]{0,80}\b(backtest|trading|strategy|returns?)\b/],
    requires: [
      { slug: "point-in-time-survivorship-free-data", severity: "critical", coveredBy: [/point[- ]in[- ]time|\bpit\b[^.;\n]{0,80}(data|universe|filing|member)/, /survivorship[- ]free|delisting\s+returns?|historical\s+(index\s+)?constituents?/, /filed_at|filing\s+(date|timestamp)|announced_ts|announcement\s+timestamp/], riskIfOmitted: "Backtesting on today's surviving index members or joining filings on fiscal period-end deletes bankruptcies and leaks financial reports weeks early.", constraintToAdd: "Use historical point-in-time constituent rosters with terminal delisting returns and ASOF-join fundamental filings strictly on public announcement timestamps.", acceptanceCriterion: "Universe membership includes delisted securities with terminal returns, and every filing join asserts filed_at <= trade_ts." },
      { slug: "corporate-actions-split-dividend-adjust", severity: "recommended", coveredBy: [/split[- ]and[- ]dividend|total[- ]return[^.;\n]{0,80}adjust|corporate\s+action[^.;\n]{0,80}adjust/, /adjustment\s+factor/, /raw[^.;\n]{0,80}unadjusted[^.;\n]{0,80}(sizing|shares|filter|as[- ]traded)/], riskIfOmitted: "Computing returns on unadjusted split jumps creates phantom crashes, while applying nominal liquidity filters to backward-adjusted prices distorts historical eligibility.", constraintToAdd: "Store raw as-traded bars separately from cumulative split and total-return adjustment factors; compute signals/PnL on adjusted series and share sizing/filters on raw prices.", acceptanceCriterion: "Return calculations use total-return adjusted prices, ex-dividend cash flows reconcile on long and short positions, and share sizing reads raw as-traded prices." },
    ],
  },
  {
    id: "qt-execution-tca",
    concept: "algorithmic order execution & transaction cost modeling",
    when: [/\b(order\s+execution|parent\s+order|child\s+orders?|execution\s+algo|vwap|twap|pov)\b[^.;\n]{0,80}\b(slippage|impact|adv|spread|fills?|backtest|live)\b/, /\b(short\s+leg|long[- ]short\s+equit|stat[- ]?arb|high[- ]turnover\s+strategy)\b[^.;\n]{0,80}\b(backtest|cost|slippage|borrow|commission|fills?)\b/],
    requires: [
      { slug: "transaction-cost-borrow-fee-modeling", severity: "critical", coveredBy: [/borrow\s+fee|stock[- ]loan|hard[- ]to[- ]borrow|\bhtb\b/, /spread[^.;\n]{0,80}impact[^.;\n]{0,80}fee|transaction\s+cost\s+model|2x\s+cost\s+stress/, /turnover[^.;\n]{0,80}penalt|locate\s+availability/], riskIfOmitted: "Omitting bid-ask spread, nonlinear market impact, financing, and hard-to-borrow short fees makes unprofitable high-turnover and short-leg backtests look viable.", constraintToAdd: "Model explicit fees, half-spread, square-root ADV impact, margin financing, and historical short-borrow fee tiers, and verify net Sharpe survives a 2x cost stress test.", acceptanceCriterion: "Backtests subtract spread, ADV-scaled impact, financing, and historical HTB borrow fees, and remain positive under a 2x cost multiplier." },
      { slug: "slippage-implementation-shortfall", severity: "recommended", coveredBy: [/implementation\s+shortfall/, /arrival\s+(price|midpoint)/, /opportunity\s+cost[^.;\n]{0,80}unfilled|post[- ]trade\s+tca/], riskIfOmitted: "Measuring only filled-order slippage or day-long VWAP hides pipeline delay and missed-trade opportunity cost when passive orders miss winning moves.", constraintToAdd: "Stamp parent orders at decision time and decompose post-trade implementation shortfall into delay, spread/fees, market impact, and unfilled opportunity cost.", acceptanceCriterion: "Post-trade TCA reconciles decision-time paper return to live net PnL including unfilled opportunity cost." },
    ],
  },
  {
    id: "qt-sizing-leverage",
    concept: "leveraged trading portfolio sizing & margin risk",
    when: [/\b((full|half|fractional)\s+kelly|kelly\s+(criterion|sizing|fraction)|portfolio\s+margin|margin\s+leverage|\d+x\s+leverage)\b[^.;\n]{0,80}\b(trading|strategy|portfolio|position|account|equity|backtest|returns?|leverage)\b/, /\bposition\s+sizing\b[^.;\n]{0,80}\b(trading|strategy|volatility|kelly|leverage|notional)\b/],
    requires: [
      { slug: "kelly-criterion-fractional-sizing", severity: "critical", coveredBy: [/fractional\s+kelly|half[- ]kelly|quarter[- ]kelly|0\.[2-5]x?\s*kelly/, /volatility[- ]target|inverse[- ]vol/, /shrinkage[^.;\n]{0,80}expected\s+return/], riskIfOmitted: "Unshrunk full Kelly or fixed-notional sizing pushes leveraged accounts past the 2x Kelly ruin cliff when return estimates carry error or volatility spikes.", constraintToAdd: "Size exposure with fractional Kelly (0.25x–0.5x) or volatility-targeted inverse-vol scaling using regularized covariances and shrinkage-adjusted returns.", acceptanceCriterion: "Position sizing uses fractional Kelly (<= 0.5x) or lagged volatility targeting with a hard gross leverage cap." },
      { slug: "leverage-margin-call-liquidation", severity: "critical", coveredBy: [/maintenance\s+margin|margin\s+(call|haircut|utilization)/, /excess[- ]liquidity|free\s+collateral|pre[- ]emptive\s+deleverag/, /hard\s+(gross\s+)?leverage\s+(cap|ceiling|limit)/], riskIfOmitted: "Without margin modeling and excess collateral buffers, a transient drawdown or crisis haircut hike forces broker liquidation at the trough.", constraintToAdd: "Simulate initial/maintenance margin and crisis haircut hikes in backtests, keep >= 40% excess liquidity, and trigger automated deleveraging before broker margin calls.", acceptanceCriterion: "Backtests enforce maintenance margin + 2x haircut stress, and live risk automates deleveraging below broker liquidation thresholds." },
    ],
  },
  {
    id: "qt-live-bot-safety",
    concept: "automated live order routing & trading bot",
    when: [/\b(live\s+trading\s+bot|automated\s+trading\s+(system|engine|bot)|order\s+routing\s+engine|market[- ]making\s+bot)\b/, /\bsend(s|ing)?\s+live\s+(orders?|trades?)\b[^.;\n]{0,80}\b(broker|exchange|fix|api)\b/],
    requires: [
      { slug: "drawdown-circuit-breaker-kill-switch", severity: "critical", coveredBy: [/kill[- ]switch/, /pre[- ]trade\s+risk\s+(checks?|gate|gateway)|price\s+collar/, /cancel[- ]on[- ]disconnect|stale[- ]feed|max(imum)?\s+(intraday|daily)\s+(loss|drawdown)\s+halt/], riskIfOmitted: "A stale feed, sign bug, or retry loop inside an automated trading bot can blow up account equity in seconds unless independent pre-trade checks and kill switches sit outside strategy code.", constraintToAdd: "Enforce max order notional, price collars, order-rate throttles, stale-feed checks, Cancel-on-Disconnect, and an intraday drawdown kill switch in an independent risk layer.", acceptanceCriterion: "An independent pre-trade risk gateway blocks collared/oversized orders and executes cancel-all + halt automatically on stale feeds or daily drawdown breaches." },
    ],
  },
  {
    id: "qt-stat-arb-pairs",
    concept: "pairs trading & statistical arbitrage spread strategy",
    when: [/\bpairs?\s+trad(ing|e|es)\b/, /\bstatistical\s+arbitrage\b|\bstat[- ]?arb\b[^.;\n]{0,80}\b(pair|spread|cointegrat|correlat|reversion)\b/],
    requires: [
      { slug: "statistical-arbitrage-cointegration", severity: "critical", coveredBy: [/cointegrat|engle[- ]granger|johansen/, /ornstein[- ]uhlenbeck|ou\s+half[- ]life/, /kalman\s+filter[^.;\n]{0,80}hedge\s+ratio|structural[- ]break\s+(exit|stop)/], riskIfOmitted: "Selecting pairs by raw price correlation or freezing in-sample hedge ratios leads to permanent spread divergence and blowups when fundamentals shift.", constraintToAdd: "Verify out-of-sample cointegration (Engle-Granger/Johansen) and Ornstein-Uhlenbeck half-life, estimate hedge ratios causally, and enforce structural-break divergence stops.", acceptanceCriterion: "Every live pair clears out-of-sample cointegration and half-life gates with causal hedge ratios and hard divergence stop-outs." },
    ],
  },
  {
    id: "qt-options-vol-risk",
    concept: "options portfolio & short-volatility strategy",
    when: [/\b(options?\s+(book|portfolio|strategy|selling)|short[- ]vol(atility)?|short\s+(puts?|straddles?|strangles?)|volatility\s+risk\s+premium|\bvrp\b)\b/],
    requires: [
      { slug: "options-greeks-delta-gamma-vega", severity: "critical", coveredBy: [/dollar\s+gamma|weighted\s+vega|2d\s+spot[^.]{0,80}vol[^.]{0,80}stress|spot[- ]by[- ]vol/, /wing[- ]hedged|protective\s+wings|gamma[^.]{0,80}limit/, /pin\s+risk/], riskIfOmitted: "Managing an options book by instantaneous delta or unweighted vega misses quadratic short-gamma gap blowups, maturity vol mismatch, and expiry pin risk.", constraintToAdd: "Limit dollar delta, 1% dollar gamma, and maturity-weighted vega, cap downside with protective wings, and enforce a 2D spot-by-vol stress grid.", acceptanceCriterion: "Options limits enforce dollar gamma, weighted vega, expiry pin cutoffs, and a 2D spot-by-vol stress loss cap." },
      { slug: "value-at-risk-expected-shortfall", severity: "recommended", coveredBy: [/expected\s+shortfall|\bcvar\b/, /full\s+revaluation/, /stressed[^.]{0,80}tail|crisis[^.]{0,80}stress[^.]{0,80}(loss|scenario)/], riskIfOmitted: "Parametric Gaussian delta-normal VaR hides nonlinear option convexity and extreme left-tail losses past the 99% threshold.", constraintToAdd: "Measure tail risk with full-revaluation Expected Shortfall (CVaR) across stressed crisis volatility scenarios rather than Gaussian VaR alone.", acceptanceCriterion: "Daily risk reports publish 99% full-revaluation Expected Shortfall alongside stressed 2008/2020 shock scenarios." },
    ],
  },
  // Wave 2B domains (AI Image/Video Gen, Ontology & Knowledge Graphs, Motion & Graphic Design, Data Visualization, Game Engineering)
  {
    id: "aigen-optical-label-lock",
    concept: "AI product packaging & brand typography fidelity",
    when: [/\b(product|bottle|packaging|skincare|cosmetic|beverage|sku)\b[^.!?\n;]{0,60}\b(diffusion|flux|sdxl|midjourney|ai\s+image|ai\s+render|generative\s+still)\b/, /\b(diffusion|flux|sdxl|midjourney|ai\s+image|generative)\b[^.!?\n;]{0,60}\b(packaging\s+label|product\s+label|ingredient\s+copy|brand\s+typography|bottle\s+label)\b/],
    requires: [
      { slug: "optical-label-typography-lock", severity: "critical", coveredBy: [/\boptical\s+label\b|\bsift(?:\s*\+\s*|\s+)tps\b|\bthin[- ]plate\s+spline\b/, /\b(composite|overlay|warp)\b[^.!?\n;]{0,60}\b(vector\s+artwork|brand\s+label|official\s+label|packaging\s+artwork)\b/, /\bcylindrical\s+(mesh\s+)?warp\b[^.!?\n;]{0,60}\b(specular|shading|relighting)\b/], riskIfOmitted: "Relying on raw diffusion latent text warps kerning, melts serifs, and publishes misspelled packaging claims or illegal ingredient text.", constraintToAdd: "Render clean container geometry and lighting first, then composite official vector label artwork via SIFT+TPS or cylindrical warp with extracted specular/shadow blending and 100% crop verification.", acceptanceCriterion: "Hero packaging labels are optically composited from official vector artwork with matched scene speculars and 100% verbatim glyph fidelity." },
      { slug: "latent-diffusion-vae-artifacts", severity: "recommended", coveredBy: [/\bpost[- ]decode\s+pixel\s+space\b|\bafter\s+(the\s+)?final\s+vae\s+decode\b/, /\bminimize\b[^.!?\n;]{0,40}\bvae\s+(round[- ]trips?|encode[- ]decode)\b|\bsingle\s+(final\s+)?vae\s+decode\b/, /\b16[- ]channel\s+vae\b|\btiled\s+vae\b/], riskIfOmitted: "Repeated pixel-to-latent VAE encode-decode loops smear fine edges, eyelashes, and micro-typography irreversibly.", constraintToAdd: "Keep intermediate refinement in latent space, decode once through the matched checkpoint VAE, and apply typography overlays only in post-decode pixel space.", acceptanceCriterion: "Pipeline avoids redundant full-canvas VAE round-trips and composites crisp brand typography after final decode." },
    ],
  },
  {
    id: "aigen-i2v-temporal-motion",
    concept: "commercial AI video anchoring & temporal stability",
    when: [/\b(ai\s+video|text[- ]to[- ]video|image[- ]to[- ]video|i2v|t2v|runway\s*(?:ml|gen[- ]?\d)|veo|kling|sora)\b[^.!?\n;]{0,70}\b(commercial|campaign|hero\s+product|brand\s+ad|storyboard|multi[- ]shot|shot\s+list)\b/, /\b(per[- ]frame\s+img2img|frame[- ]by[- ]frame\s+diffusion)\b[^.!?\n;]{0,50}\b(video|footage|clip|styliz)\b/],
    requires: [
      { slug: "i2v-keyframe-first-last-bridging", severity: "critical", coveredBy: [/\bimage[- ]to[- ]video\b[^.!?\n;]{0,60}\b(approved|verified|locked)\s+(hero\s+)?(still|keyframe|start\s+frame)\b/, /\bfirst[- \/]?(and[- \/]?)?last\s+frame\s+bridg\w*\b|\bkeyframe\s+anchoring\b/, /\banchor(ed|ing)?\s+(i2v|video)\b[^.!?\n;]{0,50}\b(hero\s+still|start\s+frame|end\s+keyframe)\b/], riskIfOmitted: "Generating branded video via unanchored text-to-video warps product silhouettes, flips lighting, and wastes budget on unusable rerolls.", constraintToAdd: "Approve and optically lock hero start stills (and matched end keyframes when bridging) before animating 3-5 s I2V clips with delta motion prompts.", acceptanceCriterion: "Every branded video shot animates an approved hero still (with matched end keyframe for bridged moves) in 3-5 s segments." },
      { slug: "temporal-consistency-flicker-suppression", severity: "recommended", coveredBy: [/\bspatiotemporal\s+attention\b|\bnative\s+(spatiotemporal\s+)?video\s+model\b/, /\b(motion[- ]compensated\s+)?deflicker\b|\boptical[- ]flow\s+(guided|warping|stabiliz)\w*\b/, /\btemporal\s+(consistency|coherence)\b[^.!?\n;]{0,50}\b(flicker|boiling|stabiliz)\w*\b/], riskIfOmitted: "Frame-by-frame img2img and unstabilized video clips suffer distracting exposure flicker, crawling textures, and swimming edges.", constraintToAdd: "Use native spatiotemporal video conditioning with conservative texture motion and motion-compensated luminance deflicker verified at 100% playback.", acceptanceCriterion: "Delivered clips show <= 1.5% luminance flicker and zero background texture boiling at native playback resolution." },
    ],
  },
  {
    id: "aigen-social-safe-zones-audio",
    concept: "vertical 9:16 social safe zones & audio loudness mastering",
    when: [/\b(9:16|reels|tiktok|youtube\s+shorts|vertical\s+social\s+video)\b(?:[^.!?\n;]|\.\d){0,220}\b(captions?|subtitles?|ctas?|text\s+overlays?|voiceovers?|audio|music|packshots?)\b/, /\b(subtitles?|captions?|ctas?)\b[^.!?\n;]{0,50}\b(reels|tiktok|youtube\s+shorts|9:16|vertical\s+social\s+video)\b/, /\b(voiceover|tts\s+narration|ai\s+voice)\b[^.!?\n;]{0,60}\b(music\s+bed|sound\s+track|background\s+music|social\s+ad|commercial\s+cut)\b/],
    requires: [
      { slug: "composition-safe-zones-aspect-crops", severity: "critical", coveredBy: [/\bsafe[- ]zone\s+(template|guide|margin|overlay|clearance|window)\b/, /\b(top|bottom|right)\s+(ui\s+)?(chrome|overlay|margin)\s+clearance\b/, /\b(420\s*px|bottom\s+margin)\b[^.!?\n;]{0,50}\b(150\s*px|right\s+margin|safe\s+zone)\b/], riskIfOmitted: "Placing subtitles, product labels, or CTAs in the bottom 22% or right 14% of 9:16 frames hides them behind Reels/TikTok UI buttons and captions.", constraintToAdd: "Compose hero subjects and burned-in captions inside verified 9:16 safe-zone overlays (top >= 250 px, bottom >= 420 px, right >= 150 px clear) with 4:5 crop safety.", acceptanceCriterion: "All 9:16 frames pass transparent Reels/TikTok/Shorts UI overlay inspection with zero obscured captions, logos, or CTAs." },
      { slug: "loudness-normalization-ducking-beds", severity: "recommended", coveredBy: [/\b-?14\s*lufs\b|\btrue\s+peak\s*(<=|at\s+or\s+below|under)\s*-?1(\.0)?\s*dbtp\b/, /\bsidechain[- ]?(duck|compress)\w*\b[^.!?\n;]{0,50}\b(music|bed|voiceover|vo)\b/, /\b(loudness\s+normaliz|loudnorm)\w*\b[^.!?\n;]{0,50}\b(duck|foley|voiceover|true\s+peak)\b/], riskIfOmitted: "Unnormalized voiceovers under loud stock music bury the spoken hook on phone speakers and trigger harsh platform limiter pumping.", constraintToAdd: "Normalize finished video audio via two-pass loudness targeting -14 LUFS (True Peak <= -1.0 dBTP), sidechain-duck music >= 12 dB under dry VO, and layer synchronized foley.", acceptanceCriterion: "Mastered audio measures -14 LUFS (±1 LU), True Peak <= -1.0 dBTP, with sidechain-ducked music and clean mono playback." },
    ],
  },
  {
    id: "aigen-cfg-sampler-reproducibility",
    concept: "diffusion CFG scaling, sampling & cross-hardware reproducibility",
    when: [/\b(comfyui|sdxl|flux|stable\s+diffusion|diffusion\s+pipeline)\b[^.!?\n;]{0,70}\b(cfg|guidance\s+scale|seed|reproduc\w*|sampler|workflow\s+json)\b/, /\b(crank|push|raise|set)\w*\s+(raw\s+)?cfg\b[^.!?\n;]{0,40}\b(1[2-9]|20|high)\b/],
    requires: [
      { slug: "cfg-guidance-scale-clipping", severity: "critical", coveredBy: [/\b(cfg\s+rescal\w*|rescaled\s+cfg|dynamic\s+thresholding)\b/, /\btrue\s+cfg\s*(=|of)?\s*1(\.0)?\b[^.!?\n;]{0,50}\b(embedded|distilled)\s+guidance\b/, /\bsweep\s+cfg\b[^.!?\n;]{0,50}\b(fixed\s+seed|4\.5|5\.0|6\.0|7\.5)\b/], riskIfOmitted: "Cranking raw CFG past a checkpoint's tonal envelope or applying SDXL guidance defaults to distilled flow models fries highlights and cooks skin texture.", constraintToAdd: "Calibrate CFG to the checkpoint architecture (SDXL 4.5-7.5; distilled flow true CFG 1.0 with embedded guidance) and enable CFG rescaling when pushing adherence.", acceptanceCriterion: "Guidance scale is matched to checkpoint architecture with zero highlight clipping or contrast burn at 100% crop." },
      { slug: "seed-determinism-cross-hardware", severity: "recommended", coveredBy: [/\bcpu\s+(rng|initial\s+noise|philox)\b|\brand_source\s*=\s*cpu\b/, /\bpin(ned|ning)?\b[^.!?\n;]{0,60}\b(sha-?256|checkpoint\s+hash|attention\s+backend|container\s+digest|custom[- ]node\s+commit)\b/, /\barchive\b[^.!?\n;]{0,40}\b(approved\s+latent|workflow\s+manifest|workflow_api\.json)\b/], riskIfOmitted: "Logging only an integer seed fails to reproduce approved assets across GPU SKUs, PyTorch builds, or unpinned attention kernels.", constraintToAdd: "Generate initial noise on CPU, pin checkpoint SHA-256 hashes, dtype, custom-node commits, and attention backends in a versioned manifest, and archive approved latents.", acceptanceCriterion: "Approved hero workflows replay deterministically across target GPU workers from a Git-tracked hash-pinned manifest." },
    ],
  },
  {
    id: "aigen-lora-consistency-control",
    concept: "multi-shot character/SKU consistency & diffusion LoRA training",
    when: [/\b(product\s+lora|character\s+lora|sku\s+lora|style\s+lora|diffusion\s+lora)\b/, /\b(consistent\s+(character|product|sku|spokesperson)|multi[- ]shot\s+(character|campaign|storyboard))\b[^.!?\n;]{0,60}\b(ai|diffusion|lora|ip[- ]adapter|video|still)\b/],
    requires: [
      { slug: "character-product-consistency-sheets", severity: "critical", coveredBy: [/\b(consistency\s+sheet|turnaround\s+(sheet|pack|plates?)|multi[- ]view\s+(reference|pack|plates?))\b/, /\borthographic\s+(front|turnaround|views?)\b[^.!?\n;]{0,50}\b(3\/4|profile|rear|flat\s+light)\b/, /\bflat[- ]lit\s+(multi[- ]view|reference\s+pack|turnaround)\b/], riskIfOmitted: "Conditioning a multi-shot campaign on one dramatic hero angle causes facial features, wardrobe, and rear packaging geometry to mutate on every cut.", constraintToAdd: "Freeze a flat-lit multi-view consistency sheet (front, 3/4, profile, rear, and macro material swatches) verified for geometric continuity before training or campaign rendering.", acceptanceCriterion: "Multi-view turnaround plates in neutral flat lighting are approved for continuity prior to LoRA training or campaign shot generation." },
      { slug: "lora-rank-overbaking-concept-bleed", severity: "recommended", coveredBy: [/\bcaption\s+(inversion|hygiene|background|lighting)\b|\bexplicit(ly)?\s+captions?\b[^.!?\n;]{0,50}\b(background|lighting|angle)\b/, /\bxy\s+(prompt\s+)?grid\b/, /\brank\s*(8|16|32)\b[^.!?\n;]{0,50}\b(overbak\w*|concept\s+bleed|checkpoint|explicit\s+caption)\b/], riskIfOmitted: "Over-training LoRAs or leaving backgrounds uncaptioned bakes studio walls into the trigger token and destroys prompt/relighting flexibility.", constraintToAdd: "Right-size LoRA rank (8-32), explicitly caption every variable background/lighting attribute, and select checkpoints via an out-of-distribution XY prompt grid.", acceptanceCriterion: "Selected LoRA checkpoint passes out-of-distribution relighting and unseen-environment grid tests without background bleed or contrast overbaking." },
    ],
  },
  {
    id: "aigen-color-pipeline-upscaling",
    concept: "AI render color pipeline & guarded 4K tiled upscaling",
    when: [/\b(ai\s+(renders?|clips?|stills?|footage)|diffusion\s+outputs?)\b[^.!?\n;]{0,60}\b(lut|color\s+grad\w*|aces|rec\.?709|4k\s+upscal\w*|supir|esrgan|rife)\b/, /\b(tiled\s+upscal\w*|supir|esrgan|4k\s+upscal\w*)\b[^.!?\n;]{0,60}\b(diffusion|denoise|tile|ai\s+image|ai\s+video)\b/],
    requires: [
      { slug: "color-science-luts-aces-pipeline", severity: "critical", coveredBy: [/\b(acescg|aces|davinci\s+wide\s+gamut|scene[- ]referred\s+working\s+space)\b/, /\brec\.?709\b[^.!?\n;]{0,50}\b(output\s+transform|odt|1-1-1|nclc\s+tag)\b/, /\bnormalize\b[^.!?\n;]{0,40}\b(white\s+balance|exposure)\b[^.!?\n;]{0,50}\b(working\s+space|show\s+lut|brand\s+key|delta\s*e|Δe)\b/], riskIfOmitted: "Slapping camera Log LUTs straight onto 8-bit sRGB AI renders crushes shadows, creates sky banding, and skews trademarked brand colors.", constraintToAdd: "Normalize neutral AI renders in a 16-bit wide-gamut working space (ACEScg/DWG), protect brand packaging hue within ΔE <= 2.5, and deliver tagged Rec.709.", acceptanceCriterion: "All cuts match white balance in wide-gamut working space, hold brand ΔE <= 2.5, and export with explicit Rec.709 1-1-1 color tags." },
      { slug: "frame-interpolation-upscaling-guards", severity: "recommended", coveredBy: [/\blow\s+denoise\b[^.!?\n;]{0,40}\b(0\.1[5-9]|0\.2\d|0\.30|tile)\b|\bdenoise\s*(0\.1[5-9]|0\.2\d|0\.30)\b/, /\b(128|160|192)\s*px\s+(tile\s+)?overlap\b|\bneutral\s+tile\s+prompt\b/, /\bscene[- ]?(change|cut)\s+detection\b[^.!?\n;]{0,50}\b(rife|interpolat\w*)\b/], riskIfOmitted: "High-denoise prompted tiled upscaling hallucinates mini-faces and mutates text, while unguarded RIFE blurs across scene cuts.", constraintToAdd: "Keep tiled generative upscaling at 0.18-0.30 denoise with >= 128 px overlap and neutral tile prompts, composite labels post-upscale, and enable scene-cut detection on RIFE.", acceptanceCriterion: "4K upscaled masters pass 100% crop inspection with zero tile seams, background hallucinations, or cross-cut interpolation ghosts." },
    ],
  },
  {
    id: "aigen-provenance-rights-economics",
    concept: "commercial AI clearance, provenance & studio QA triage",
    when: [/\b(paid\s+(media|ad|campaign)|commercial\s+(ad|campaign|launch|release))\b[^.!?\n;]{0,70}\b(ai\s+(image|video|talent|voice|spokesperson|asset)|generative\s+(ai|media|video|still))\b/, /\b(ai\s+(image|video|asset|talent|spokesperson|voice\s+clone)|generative\s+(ai|media|video|still)|community\s+lora|civitai)\b[^.!?\n;]{0,60}\b(commercial|paid\s+(ad|media|campaign)|client\s+campaign|publish|launch)\b/],
    requires: [
      { slug: "rights-likeness-commercial-clearance", severity: "critical", coveredBy: [/\b(commercial\s+license\s+allowlist|cleared\s+(checkpoint|model|lora)\s+allowlist|commercial\s+clearance\s+gate)\b/, /\bwritten\s+(talent|likeness|voice)\s+(release|consent|addendum)\b/, /\b(trademark|background\s+logo)\s+scan\b[^.!?\n;]{0,50}\b(license|release|clearance)\b/], riskIfOmitted: "Shipping paid ads from non-commercial weights, unconsented talent likenesses, or unscreened trademarks exposes the brand to takedowns and legal liability.", constraintToAdd: "Enforce a pre-ship clearance gate verifying commercial model/LoRA licenses, written talent/voice releases, zero living-artist/celebrity prompts, and a background trademark scan.", acceptanceCriterion: "Every published commercial asset links to an allowlisted model license, signed likeness/voice release (if human), and clean trademark scan." },
      { slug: "c2pa-content-credentials-provenance", severity: "recommended", coveredBy: [/\bc2pa\b|\bcontent\s+credentials\b/, /\b(cryptographic\s+provenance|soft[- ]binding\s+watermark|imperceptible\s+watermark|synthid)\b/], riskIfOmitted: "Stripping provenance metadata or omitting soft-binding watermarks breaks auditability and synthetic-media disclosure compliance.", constraintToAdd: "Sign assets with C2PA Content Credentials, preserve ingredient manifests through compositing and CDN delivery, and pair with imperceptible soft-binding watermarks.", acceptanceCriterion: "Published deliverables retain verifiable C2PA Content Credentials or recoverable soft-binding provenance watermarks." },
      { slug: "batch-seed-sweeps-critic-triage", severity: "recommended", coveredBy: [/\b100%\s+(native\s+)?(macro\s+)?crop\b|\bblind\s+(visual\s+)?critic\b/, /\bcontact[- ]?sheet\s+(triage|culling|selection|review)\b|\bship\s*\/\s*kill\s+(rubric|verdict|gate)\b/], riskIfOmitted: "Approving AI assets from scaled-down thumbnails misses six-finger hands, warped labels, and edge defects until after ad launch.", constraintToAdd: "Cull draft seed sweeps via contact sheets first, then gate every promoted finalist on a blind 100% native macro-crop SHIP/KILL critic check.", acceptanceCriterion: "Every shipped hero still and video cut carries a logged blind critic PASS at 100% native resolution." },
    ],
  },
  {
    id: "ont-shacl-owa-validation",
    concept: "RDF/OWL ontology modeling & SHACL closed-world validation",
    when: [/\b(rdf|owl|shacl)\b[^.!?\n;]{0,80}\b(ontology|validation|schema|ingest|mincardinality|shapes?|open[- ]world)\b/, /\b(ontology|knowledge\s+graph)\b[^.!?\n;]{0,80}\b(owl|shacl|rdf\s+triples?(?!\s+stores?)|open[- ]world)\b/],
    requires: [
      { slug: "owl-rdf-triples-shacl-shapes", severity: "critical", coveredBy: [/\bshacl\b[^.!?\n;]{0,60}\b(shapes?|validat\w*|gate|ci|ingest|nodeshape|mincount)\b/, /\bclosed[- ]world\s+shacl\s+validation\b/, /\bshacl\s+(nodeshapes?|propertyshapes?|constraints?)\b/], riskIfOmitted: "Relying on OWL open-world axioms for write-time validation lets malformed triples and missing required properties enter the knowledge graph silently.", constraintToAdd: "Enforce closed-world SHACL NodeShapes and PropertyShapes on every ingestion batch and CI change, blocking sh:Violation records before graph commit.", acceptanceCriterion: "Every core ontology class has a SHACL NodeShape executed at ingest that rejects missing required predicates, wrong datatypes, and invalid target classes." },
      { slug: "open-world-vs-closed-world-assumption", severity: "recommended", coveredBy: [/\b(owa|open[- ]world)\b[^.!?\n;]{0,60}\b(cwa|closed[- ]world)\b/, /\bclosed[- ]world\s+(boundary|assumption|validation|access\s+control)\b/, /\bexplicit\s+negative\s+(assertions?|facts?)\b|\babsence\s+is\s+unknown\b/], riskIfOmitted: "Blurring open-world inference with closed-world integrity or authorization checks either lets incomplete records pass or treats missing triples as proven non-existence.", constraintToAdd: "Declare explicit CWA boundaries for write validation and access control while applying OWA only to incomplete cross-source inference with explicit negative assertions where needed.", acceptanceCriterion: "Architecture explicitly separates CWA (ingest validation, deny-by-default authz) from OWA (multi-source reasoning) and models verified absence explicitly." },
    ],
  },
  {
    id: "ont-entity-uri-provenance",
    concept: "Knowledge graph entity resolution, canonical URIs & claim provenance",
    when: [/\bknowledge\s+graph\b[^.!?\n;]{0,80}\b(entity\s+resolution|canonical\s+uris?|record\s+linkage|merg(e|ing)\s+entities|provenance|named\s+graphs?)\b/, /\b(canonical\s+uris?|entity\s+resolution|prov-?o|named\s+graphs?)\b[^.!?\n;]{0,80}\b(triples?|knowledge\s+graph|claims?|ontology)\b/],
    requires: [
      { slug: "canonical-uri-entity-resolution", severity: "critical", coveredBy: [/\bopaque\b[^.!?\n;]{0,50}\b(canonical\s+)?(uris?|iris?)\b/, /\bblocking\s+keys?\b[^.!?\n;]{0,60}\b(threshold|precision|match|linkage)\b/, /\breversible\s+(source|merge)\s+(links?|audit|trail)\b|\bcanonical\s+(uris?|iris?)\b[^.!?\n;]{0,60}\b(immutable|blocking|precision)\b/], riskIfOmitted: "Auto-merging entities by display name or minting mutable label-based URIs causes irreversible false merges and breaks downstream links on rebrands.", constraintToAdd: "Mint opaque, immutable canonical URIs, resolve records via blocking keys and calibrated precision thresholds (>= 99.5% auto-merge), and preserve reversible source-record links.", acceptanceCriterion: "Canonical URIs contain no mutable labels, entity linkage uses blocking plus precision thresholds, and source IDs stay linked for unmerge recovery." },
      { slug: "provenance-prov-o-named-graphs", severity: "critical", coveredBy: [/\bprov-?o\b/, /\bnamed\s+graphs?\b[^.!?\n;]{0,60}\b(provenance|retract|quads?|source|extractor)\b/, /\bclaim[- ]level\s+(provenance|attribution)\b|\bwasderivedfrom\b|\bwasgeneratedby\b/], riskIfOmitted: "Flattening multi-source facts into an unattributed default graph prevents source citations, conflict ranking, and surgical retraction of defective runs.", constraintToAdd: "Store every claim in an addressable Named Graph (quad) or PROV-O provenance record capturing source URI, extractor version, agent, and timestamp.", acceptanceCriterion: "Every triple carries PROV-O / Named Graph attribution so any defective ingestion or extractor run can be isolated and retracted cleanly." },
    ],
  },
  {
    id: "ont-bitemporal-reification",
    concept: "Bi-temporal knowledge graphs & n-ary relationship reification",
    when: [/\b(temporal|bi[- ]?temporal)\s+(knowledge\s+)?graph\b/, /\b(knowledge\s+graph|ontology|graph\s+edges?)\b[^.!?\n;]{0,80}\b(valid\s+time|assertion\s+time|historical\s+edges?|retroactive\s+correction|reification|n[- ]?ary|hypergraph|rdf[- ]?star)\b/],
    requires: [
      { slug: "bitemporal-knowledge-graphs", severity: "critical", coveredBy: [/\bvalid[- ]?time\b[^.!?\n;]{0,60}\b(assertion|transaction)[- ]?time\b/, /\bvalid_from\b[^.!?\n;]{0,50}\basserted_at\b/, /\bsupersed(e|ed|ing)\b[^.!?\n;]{0,60}\b(assertions?|intervals?|history)\b|\bas[- ]of\s+(valid|knowledge)\b/], riskIfOmitted: "Overwriting historical graph edges in place or tracking only a single updated_at timestamp destroys audit reproducibility after retroactive corrections.", constraintToAdd: "Stamp time-varying facts with half-open valid-time (`[valid_from, valid_to)`) and append-only assertion-time (`asserted_at`, `superseded_at`) intervals, superseding corrections instead of overwriting.", acceptanceCriterion: "As-of queries reproduce both what is now believed true for a past date and what the graph believed on an earlier decision date." },
      { slug: "reification-hypergraphs-n-ary-relations", severity: "recommended", coveredBy: [/\breifi(ed|cation)\b[^.!?\n;]{0,60}\b(event|statement|node|fact|n[- ]?ary)\b/, /\brdf[- ]?star\b|\bhyperedges?\b|\bintermediate\s+(event|participation|fact)\s+nodes?\b/, /\bn[- ]?ary\s+(nodes?|relations?|relationships?)\b/], riskIfOmitted: "Flattening 3-way or qualified relationships into pairwise binary edges creates phantom combinations and property collisions when pairs interact in multiple contexts.", constraintToAdd: "Promote multi-party or multi-instance relationships into first-class reified n-ary event nodes and reserve RDF-star or edge properties for lightweight statement metadata.", acceptanceCriterion: "Multi-party and time-qualified facts are modeled as reified n-ary nodes or RDF-star statements with zero parallel-array edge properties." },
    ],
  },
  {
    id: "ont-graph-traversal-scale",
    concept: "Graph database traversal bounds, supernodes & store selection",
    when: [/\b(cypher|sparql|iso\s+gql|graph\s+database|property\s+graph|triple\s+store)\b[^.!?\n;]{0,80}\b(traversal|multi[- ]hop|variable[- ]length|supernode|path\s+query|endpoint|hops?)\b/, /\b(supernodes?|hop\s+explosion|variable[- ]length\s+path|multi[- ]hop\s+traversal)\b/, /\bmatch\s*\([^)]{1,30}\)-\[\*\]-\([^)]{1,30}\)/],
    requires: [
      { slug: "graph-traversal-supernodes-hop-explosion", severity: "critical", coveredBy: [/\b(hop\s+(cap|limit|bound)|bounded\s+(hop|traversal|1\.\.3|k[- ]hop))\b/, /\bsupernode\b[^.!?\n;]{0,60}\b(cap|ceiling|guard|filter|bucket|skip|threshold)\b/, /\bedge[- ]type\s+(allowlist|filter)\b[^.!?\n;]{0,60}\b(timeout|hop|direction)\b/], riskIfOmitted: "Unbounded multi-hop traversals that cross high-degree supernodes cause exponential fanout, memory exhaustion, and cluster-wide latency spikes.", constraintToAdd: "Enforce explicit hop upper bounds (`1..3`), directional edge-type allowlists, supernode degree ceilings or bucketed fanout, and strict query timeouts.", acceptanceCriterion: "Every production traversal specifies an explicit hop cap, directional typed edge filter, supernode degree guard, and p95 latency timeout." },
      { slug: "lpg-vs-rdf-triple-stores", severity: "recommended", coveredBy: [/\blpg\b[^.!?\n;]{0,60}\brdf\b|\bproperty\s+graph\b[^.!?\n;]{0,60}\btriple\s+store\b/, /\bindex[- ]free\s+adjacency\b|\bworkload[- ]aligned\s+graph\s+store\b/, /\b(cypher|gql)\b[^.!?\n;]{0,60}\b(traversal|oltp)\b[^.!?\n;]{0,60}\b(sparql|shacl|rdf)\b/], riskIfOmitted: "Choosing a graph store mismatched to the dominant workload forces painful workarounds or unnecessary operational overhead on shallow relational joins.", constraintToAdd: "Justify LPG (native edge properties, sub-50 ms OLTP hops) versus RDF Triple Store (global URIs, SPARQL, SHACL, Named Graphs) versus relational SQL against benchmarked top-5 queries.", acceptanceCriterion: "Architecture doc benchmarks top-5 query patterns and justifies LPG, RDF Triple Store, or relational storage explicitly." },
    ],
  },
  {
    id: "ont-graphrag-extraction-grounding",
    concept: "GraphRAG retrieval & LLM knowledge-graph extraction pipelines",
    when: [/\bgraph\s*rag\b/, /\b(llm|language\s+model)\b[^.!?\n;]{0,80}\b(triple\s+extraction|extract\w*\s+triples|knowledge\s+graph\s+extraction|populate\s+a\s+knowledge\s+graph)\b/, /\bhybrid\s+vector\b[^.!?\n;]{0,60}\b(graph|subgraph)\b/],
    requires: [
      { slug: "kg-extraction-hallucination-guards", severity: "critical", coveredBy: [/\b(ontology|predicate|schema)\s+(allowlist|whitelist)\b/, /\bverbatim\s+(source[- ]?span|quote\s+span)\b|\bsource[- ]?span\s+(verification|check|grounding)\b/, /\bstaging\s+named\s+graph\b[^.!?\n;]{0,60}\bshacl\b|\bshacl\s+(gate|validation)\b[^.!?\n;]{0,60}\b(extract|triple)\b/], riskIfOmitted: "Unconstrained LLM triple extraction pollutes the graph with invented predicates, duplicate entity aliases, and hallucinated edges unsupported by source text.", constraintToAdd: "Restrict LLM extraction to a closed ontology predicate allowlist via structured output, resolve entities to canonical URIs, verify verbatim source spans, and pass staging SHACL validation before promotion.", acceptanceCriterion: "LLM extraction rejects non-allowlisted predicates, verifies verbatim chunk span offsets programmatically, links canonical URIs, and passes SHACL before commit." },
      { slug: "hybrid-vector-graph-subgraph-grounding", severity: "critical", coveredBy: [/\b(k[- ]hop|1[-–]2\s+hop|bounded)\s+subgraph\b/, /\brrf\b[^.!?\n;]{0,60}\b(rerank|subgraph|graph)\b|\breciprocal\s+rank\s+fusion\b/, /\bacl\b[^.!?\n;]{0,60}\b(graph\s+edges?|subgraph|trimming|filter)\b|\bentity[- ]linked\s+chunks?\b/], riskIfOmitted: "Dumping unpruned multi-hop neighborhoods bloats LLM context with noise, while skipping ACL filtering on graph edges leaks restricted relationships.", constraintToAdd: "Seed retrieval with hybrid BM25 + dense search over entity-linked chunks, expand an ACL-filtered 1–2 hop subgraph, fuse/rerank with RRF, and serialize triples with source citations.", acceptanceCriterion: "Hybrid retrieval enforces ACLs on both vector chunks and graph edges, caps serialized subgraph triples, and attaches source chunk IDs to every cited edge." },
    ],
  },
  {
    id: "ont-kinetic-action-writeback",
    concept: "Kinetic ontology Action types & governed operational write-back",
    when: [/\b(kinetic\s+ontology|ontology\s+action\s+types?|ontology\s+write[- ]?back)\b/, /\b(ontology|knowledge\s+graph)\b[^.!?\n;]{0,80}\b(write[- ]?back|mutat(e|ing)\s+objects?|action\s+types?|agent\s+writes?)\b/, /\baction\s+contracts?\b[^.!?\n;]{0,60}\bwrite[- ]?backs?\b|\b(agents?|operational)\b[^.!?\n;]{0,60}\bwrite[- ]?backs?\b/],
    requires: [
      { slug: "kinetic-ontology-action-writeback", severity: "critical", coveredBy: [/\b(route|enforc(e|ing)|execut(e|ing)|us(e|ing)|via|through)\b[^.!?\n;]{0,40}\btyped\s+action\s+(contracts?|types?|definitions?)\b/, /\bidempotency\s+keys?\b[^.!?\n;]{0,60}\b(write[- ]?back|action|audit)\b/, /\bdry[- ]?run\b[^.!?\n;]{0,60}\b(preview|rbac|abac|preconditions?)\b[^.!?\n;]{0,60}\b(audit|write[- ]?back)\b/], riskIfOmitted: "Giving agents or apps direct database write access bypasses business preconditions, duplicates side effects on retry, and leaves no auditable record of state mutations.", constraintToAdd: "Route all mutations through typed ontology Action contracts enforcing server-side preconditions, RBAC/ABAC checks, dry-run previews, idempotency keys, and an immutable audit ledger.", acceptanceCriterion: "Zero direct agent DB writes exist; every operational mutation executes a typed Action with idempotency key, policy check, and immutable audit log entry." },
      { slug: "operational-ontology-objects-actions", severity: "recommended", coveredBy: [/\bcanonical\s+(object\s+types?|primary\s+key)\b/, /\btyped\s+links?\b[^.!?\n;]{0,60}\bcardinality\b/, /\bobjects?\b[^.!?\n;]{0,40}\blinks?\b[^.!?\n;]{0,40}\bactions?\b/], riskIfOmitted: "Attaching actions to raw bronze tables instead of canonical Object and Link types replicates schema sprawl and breaks policy inheritance.", constraintToAdd: "Bind Actions to canonical business Object types and explicit cardinality-checked Link types backed by primary-keyed datasets.", acceptanceCriterion: "Every Action binds to canonical Object types with explicit Link cardinalities and inherited object-level security policies." },
    ],
  },
  {
    id: "ont-systems-loops-delays",
    concept: "Systems-thinking feedback loops, delays & leading indicators",
    when: [/\b(feedback\s+loop|causal\s+loop|bullwhip\s+effect|balancing\s+loop|reinforcing\s+loop|stocks?\s+and\s+flows?)\b[^.!?\n;]{0,80}\b(delay|overshoot|oscillat|control|policy|autoscal|inventory|kpi|indicator|system)\b/, /\b(meadows\s+leverage|system\s+archetypes?|fixes\s+that\s+fail|shifting\s+the\s+burden)\b/],
    requires: [
      { slug: "system-delays-bullwhip-phase-lag", severity: "critical", coveredBy: [/\b(information|material)\s+delays?\b[^.!?\n;]{0,60}\b(damped|gain|in[- ]flight|hysteresis|lead\s+time|shared\s+pos)\b/, /\bin[- ]flight\s+(supply\s+line|pipeline|capacity|orders?)\b/, /\bhysteresis\b[^.!?\n;]{0,60}\b(deadband|cooldown|delay)\b|\bbullwhip\s+variance\s+ratio\b/], riskIfOmitted: "Applying undamped control gain to delayed signals or ignoring the in-flight supply line amplifies small fluctuations into phase-lag oscillation and bullwhip swings.", constraintToAdd: "Measure information and material delays explicitly, track the in-flight supply line, add hysteresis deadbands, and damp control gain to stay below loop lead time.", acceptanceCriterion: "Control policy accounts for sensing/actuation delays and in-flight pipeline, includes deadband/cooldown damping, and tracks variance amplification ratio." },
      { slug: "feedback-loop-observability-indicators", severity: "recommended", coveredBy: [/\bleading\b[^.!?\n;]{0,50}\blagging\b[^.!?\n;]{0,60}\b(indicators?|metrics?|flow|stock)\b/, /\bresidence\s+time\b|\binflow[- \/]outflow\s+ratio\b/, /\bupstream\s+leading\s+(flow|queue|signals?|indicators?)\b/], riskIfOmitted: "Steering complex loops solely by lagging outcome stocks delays corrective action until buffers are exhausted and damage has compounded.", constraintToAdd: "Pair every lagging outcome stock metric with empirically validated leading flow, queue residence-time, and saturation indicators mapped to an owner and balancing action.", acceptanceCriterion: "Observability dashboard pairs lagging stocks with causal leading flow/queue indicators and defines the balancing actuator each leading alert triggers." },
    ],
  },
  {
    id: "mv-vestibular-reduced-motion",
    concept: "vestibular motion safety & reduced-motion support",
    when: [/\b(parallax|scroll[- ]jacking|scroll[- ]linked\s+zoom|full[- ]screen\s+(zoom|spin|scale))\b/, /\bauto[- ]?play(s|ing)?\s+(looping\s+)?(hero\s+)?(video|background\s+motion|marquee|banner)\b/, /\bprefers[- ]reduced[- ]motion\b|\bvestibular\b/],
    requires: [
      { slug: "motion-accessibility-vestibular-safety", severity: "critical", coveredBy: [/\bprefers[- ]reduced[- ]motion\b[^.!?\n;]{0,80}\b(opacity|crossfade|fade|0\s*px|disable|substitute|pause)\b/, /\b(opacity\s+crossfade|calm\s+fade)\s+(substitute|fallback)\b/, /\bpause\s+(button|control|toggle)\b[^.!?\n;]{0,60}\b(auto[- ]?play|loop|marquee|video)\b/], riskIfOmitted: "Unguarded parallax, full-screen zooms, and unpausable loops trigger vestibular nausea and violate WCAG 2.2.2 and 2.3.3.", constraintToAdd: "Honor prefers-reduced-motion across both CSS and JS by substituting spatial travel and parallax with a 100-150 ms opacity crossfade, and add a visible Pause control to any loop exceeding 5 s.", acceptanceCriterion: "Reduced-motion mode replaces parallax/zoom with <= 150 ms opacity crossfades (0 px travel) and auto-playing loops > 5 s expose a Pause control." },
      { slug: "exaggeration-vs-restraint-motion", severity: "recommended", coveredBy: [/\b(frequency[- ]calibrated|high[- ]frequency\s+utility)\b/, /\b(utility|daily)\s+(ui|controls?)\b[^.!?\n;]{0,60}\b(under|<=|<)\s*(150|200)\s*ms\b/, /\breserve\s+expressive\s+(motion|springs?|choreography)\s+for\s+(hero|brand|milestone)\b/], riskIfOmitted: "Applying slow expressive hero choreography to daily controls causes motion fatigue within minutes of real work.", constraintToAdd: "Calibrate motion inversely to interaction frequency: keep high-frequency utility controls <= 150 ms with zero overshoot and reserve expressive choreography for rare brand/milestone moments.", acceptanceCriterion: "High-frequency controls (menus, tabs, filters) settle in <= 150 ms without overshoot while expressive motion is restricted to hero or milestone moments." },
    ],
  },
  {
    id: "mv-motion-tokens-easing",
    concept: "UI motion tokens, duration scales & easing curves",
    when: [/\btransition\s*:\s*all\b/, /\b(motion|animation)\s+(tokens?|system|spec|durations?|easing)\b[^.!?\n;]{0,80}\b(bezier|linear|ms|duration|curve|modal|drawer|popover)\b/, /\blinear\s+easing\s+for\s+(ui|modal|drawer|card|popover)\b/],
    requires: [
      { slug: "motion-design-tokens-scales", severity: "critical", coveredBy: [/\bsemantic\s+(motion\s+)?tokens?\b[^.!?\n;]{0,80}\b(duration|easing|curve|distance)\b/, /\b(duration|easing)\s+scale\b[^.!?\n;]{0,60}\b(transform|opacity)\b/, /\banimate\s+only\s+(transform\s+and\s+opacity|gpu\s+compositor\s+properties)\b/], riskIfOmitted: "Using transition: all and hardcoded magic millisecond values causes layout-property jank, inconsistent timing, and broken reduced-motion overrides.", constraintToAdd: "Centralize durations (<= 5 tiers), curves, and shift distances into semantic motion tokens scoped strictly to transform and opacity with a root reduced-motion override.", acceptanceCriterion: "Zero transition: all declarations exist; all transitions reference semantic duration/curve tokens over transform/opacity with a root reduced-motion override." },
      { slug: "slow-in-slow-out-bezier-curves", severity: "recommended", coveredBy: [/\bease[- ]out\s+for\s+entrances?\b[^.!?\n;]{0,60}\bease[- ]in\s+for\s+exits?\b/, /\basymmetric\s+(cubic[- ]bezier|ease[- ]out)\b/, /\bcubic[- ]bezier\(\s*0\.\d+/], riskIfOmitted: "Linear easing or sluggish ease-in on entrances makes panels feel mechanical and unresponsive after clicks.", constraintToAdd: "Pair snappy asymmetric ease-out curves for entering UI with faster ease-in curves (25-35% shorter) for exits, reserving linear timing for progress indicators.", acceptanceCriterion: "Entrances use asymmetric ease-out curves, exits run 25-35% faster on ease-in, and linear easing is limited to continuous progress or rotation." },
    ],
  },
  {
    id: "mv-gesture-spring-transitions",
    concept: "gesture-driven springs & shared-element transitions",
    when: [/\b(bottom\s+sheet|swipe[- ]to[- ]dismiss|drag(gable)?\s+(card|drawer|sheet)|pull[- ]to[- ]refresh)\b[^.!?\n;]{0,80}\b(animation|easing|spring|transition|velocity|snap)\b/, /\b(shared[- ]element|card[- ]to[- ]detail|hero\s+card)\s+(transition|expand|morph)\b/, /\bblock(s|ing)?\s+pointer\s+input\s+until\s+(the\s+)?animation\b/],
    requires: [
      { slug: "velocity-inheriting-spring-gestures", severity: "critical", coveredBy: [/\bvelocity\s+inheritance\b|\binherit(s|ing)?\s+(pointer|release|gesture)\s+velocity\b/, /\binterruptible\s+spring\b/, /\bre[- ]grabbable\s+mid[- ]flight\b|\bnever\s+block(s|ing)?\s+(pointer|touch)\s+input\b/], riskIfOmitted: "Fixed-duration CSS easing discards swipe velocity and locking pointer input mid-flight makes touch sheets feel dead and unresponsive.", constraintToAdd: "Pass smoothed pointer release velocity into an interruptible near-critically damped spring solver and keep gestures re-grabbable throughout settle.", acceptanceCriterion: "Swipe releases inherit pointer velocity into an interruptible spring solver with 0 ms input lockout during settle." },
      { slug: "shared-element-flip-transitions", severity: "recommended", coveredBy: [/\bflip\s+(technique|inversion|animation|pipeline)\b/, /\bview\s+transitions?\s+api\b|\bview[- ]transition[- ]name\b/, /\binvert(s|ing)?\s+(bounding\s+box|geometry)\b[^.!?\n;]{0,60}\btransform\b/], riskIfOmitted: "Animating width, height, top, and left directly triggers per-frame layout reflow and warps aspect ratios on card expansions.", constraintToAdd: "Use FLIP bounding-box inversion or uniquely scoped View Transitions over GPU transforms, crossfading inner content across aspect-ratio shifts.", acceptanceCriterion: "Card-to-detail transitions animate transform/opacity only via FLIP or View Transitions with zero per-frame layout thrashing." },
    ],
  },
  {
    id: "mv-programmatic-motion-determinism",
    concept: "programmatic video & Remotion render determinism",
    when: [/\b(remotion|programmatic\s+video|headless\s+video\s+render|code[- ]driven\s+(video|motion\s+graphics))\b/, /\b(date\.now|math\.random|requestanimationframe|settimeout)\b[^.!?\n;]{0,60}\b(remotion|video\s+render|frame\s+render|chunk\s+render)\b/],
    requires: [
      { slug: "procedural-programmatic-motion", severity: "critical", coveredBy: [/\bpure\s+function\s+of\s+(the\s+)?frame\b|\bf\(frame\)\b/, /\bseeded\s+prng\b|\bdeterministic\s+seed\b/, /\bdelayrender\b[^.!?\n;]{0,60}\b(font|asset|image)\b/], riskIfOmitted: "Wall-clock timers, CSS transitions, and unseeded Math.random() flicker and freeze when parallel headless workers render video chunks out of order.", constraintToAdd: "Compute every property purely from frame, fps, and a deterministic seeded PRNG with explicit delayRender() asset/font gates and zero CSS/wall-clock timers.", acceptanceCriterion: "Every rendered frame is a pure function f(frame, seed) with font/asset load gates and byte-identical parallel chunk output." },
      { slug: "timing-spacing-frame-rate-cadence", severity: "recommended", coveredBy: [/\b(24|30|60|120)\s*fps\b[^.!?\n;]{0,60}\b(cadence|duration|seconds\s*\*\s*fps|delta)\b/, /\bseconds\s*\*\s*fps\b|\bfps[- ]independent\b/, /\bon\s+ones\b[^.!?\n;]{0,40}\bon\s+twos\b/], riskIfOmitted: "Hardcoding raw frame numbers breaks pacing whenever output fps changes from 30 to 60 fps.", constraintToAdd: "Declare an explicit target frame rate (24/30/60 fps) and parameterize scene timings in seconds * fps so cadence changes stay duration-invariant.", acceptanceCriterion: "Target frame rate is explicitly configured and all durations derive from seconds * fps rather than hardcoded frame literals." },
    ],
  },
  {
    id: "mv-swiss-grid-microtypography",
    concept: "editorial Swiss grid & micro-typography readability",
    when: [/\b(editorial|magazine|article|publication|long[- ]form)\s+(layout|page|typography|design|spec)\b/, /\b(body\s+copy|article\s+paragraphs?)\b[^.!?\n;]{0,60}\b(120|130|140|160)\+?\s*ch\b/, /\bpositive\s+letter[- ]spacing\s+on\s+(lowercase|body)\b|\bjustif(y|ied)\s+narrow\s+columns?\b/],
    requires: [
      { slug: "swiss-typographic-grid-systems", severity: "critical", coveredBy: [/\b(12|8|6)[- ]column\s+(modular\s+)?grid\b/, /\bbaseline\s+grid\b[^.!?\n;]{0,60}\b(4|8)\s*(px|pt)\b/, /\bouter\s+margins?\b[^.!?\n;]{0,40}\bgutter\b/], riskIfOmitted: "Ad-hoc pixel placement and unaligned baselines create wobbly vertical seams and cramped column gutters across editorial layouts.", constraintToAdd: "Snap layout modules to a defined modular column grid (e.g., 12 columns) and 4/8 px baseline lattice with outer margins >= 1.5x gutter width.", acceptanceCriterion: "All editorial containers align to declared column/gutter tracks and cross-column baselines lock to the shared baseline increment." },
      { slug: "micro-typography-kerning-measure", severity: "recommended", coveredBy: [/\b(45|50|60|65)[-–](70|75)\s*ch\b|\bmax[- ]width\s*:\s*(60|65|66|70)ch\b/, /\b(1\.4|1\.45|1\.5|1\.55|1\.6)\s*(leading|line[- ]height)\b/, /\boptical\s+(kerning|margin\s+alignment)\b|\bhanging\s+punctuation\b/], riskIfOmitted: "Full-width 120+ ch lines, positive lowercase tracking, and loose headline leading strain eye tracking and break word shapes.", constraintToAdd: "Constrain body prose to 45-75 ch at 1.4-1.6 leading, tighten display leading to 1.05-1.2, keep lowercase body tracking at 0 em, and enable optical kerning/hanging punctuation.", acceptanceCriterion: "Body measure stays within 45-75 ch at 1.4-1.6 line-height, display headings use 1.05-1.2 line-height, and lowercase body tracking is 0 em." },
    ],
  },
  {
    id: "mv-print-gamut-bleed-production",
    concept: "print & packaging color gamut, resolution & bleed handoff",
    when: [/\b(print\s+(brochure|poster|handoff|spec|file|press)|packaging\s+(dieline|box|print)|press[- ]ready\s+pdf|offset\s+print)\b/, /\bexport(s|ing)?\s+(72\s*dpi|rgb\s+png|screen[- ]res)\b[^.!?\n;]{0,50}\bprint\b/],
    requires: [
      { slug: "print-vs-screen-color-gamuts", severity: "critical", coveredBy: [/\bcmyk\s+icc\s+profile\b|\bsoft[- ]proof(ed|ing)?\b/, /\bpantone\s+(spot|pms)\b/, /\b100%\s*k\b[^.!?\n;]{0,50}\b(body|small)\s+(text|copy|type)\b/], riskIfOmitted: "Sending raw RGB files to offset press causes unpredictable dull color shifts, and 4-color small black text creates registration fringes.", constraintToAdd: "Convert and soft-proof print artwork under the printer's CMYK ICC profile (or Pantone spot inks), keep TAC <= 300%, and set small black copy in 100% K only.", acceptanceCriterion: "Press PDF uses target CMYK ICC profile/Pantone spot inks, soft proof is approved, total ink <= 300%, and small black copy is pure 100% K." },
      { slug: "vector-vs-raster-bleed-trim", severity: "critical", coveredBy: [/\b300\s*(?:effective\s+)?(?:dpi|ppi)\b[^.!?\n;]{0,80}(?<![\d.-])(?:3\s*mm|0\.125\s*in)\s+bleed\b/, /(?<![\d.-])(?:3\s*mm|0\.125\s*in)\s+bleed\b[^.!?\n;]{0,60}\b(?:5\s*mm|safe(?:ty)?\s+margin)\b/, /\bvector\s+(?:logos?|type|typography)\b[^.!?\n;]{0,80}(?<![\d.-])(?:3\s*mm|0\.125\s*in)\s+bleed\b/], riskIfOmitted: "72 DPI raster exports pixelate typography and missing 3 mm bleed leaves white paper slivers along trimmed edges.", constraintToAdd: "Keep logos and typography as vectors in PDF/X-4, verify >= 300 effective DPI for placed photos, and include 3 mm (0.125 in) bleed with >= 5 mm inner safety margins.", acceptanceCriterion: "Pre-flight confirms vector logos/type, >= 300 effective DPI on all photos, 3 mm bleed past trim, and all live text >= 5 mm inside trim." },
    ],
  },
  {
    id: "mv-brand-identity-icon-system",
    concept: "brand mark lockups, clearspace & iconography grid discipline",
    when: [/\b(brand\s+(guidelines|identity|mark)|logo\s+(lockup|usage|placement|clearspace)|co[- ]branding\s+lockup)\b/, /\b(custom\s+)?icon\s+(set|library|system|pack)\s+(spec|design|guidelines)\b/],
    requires: [
      { slug: "brand-identity-clearspace-lockups", severity: "critical", coveredBy: [/\b(x[- ]height|cap[- ]height|symbol[- ]height)\s+clearspace\b|\bclearspace\s+(zone|rule|floor)\b/, /\bminimum\s+(logo\s+|wordmark\s+)?(size|width)\b/, /\b(horizontal|stacked|mark[- ]only)\s+lockups?\b/], riskIfOmitted: "Unprotected logos get stretched, crowded into zero clearspace, or shrunk until taglines blur into unreadable smudges.", constraintToAdd: "Specify proportional x-height clearspace, approved horizontal/stacked/mark-only vector lockups, monochrome reversed variants, and hard minimum size floors.", acceptanceCriterion: "Brand spec defines proportional clearspace, approved vector lockups, reversed colorways, and exact minimum pixel/mm floors." },
      { slug: "iconography-grid-keylines-weight", severity: "recommended", coveredBy: [/\b(24|16)\s*[x×]\s*(24|16)\s*px\s+(icon\s+)?(grid|canvas)\b/, /\bkeyline\s+(shapes?|templates?|grid)\b/, /\buniform\s+stroke\s+weight\b|\boptical\s+weight\s+(balance|equalization)\b/], riskIfOmitted: "Drawing icons without keyline templates or uniform stroke weights creates mismatched optical mass and blurry half-pixel edges.", constraintToAdd: "Author all icons on a shared 24x24 px grid with 2 px live-area padding, keyline area templates (20 px circle / 18 px square), and uniform stroke/cap/radius rules.", acceptanceCriterion: "All icons share one 24x24 px grid, keyline optical sizing, pixel-aligned stroke weight, and uniform corner/cap styling." },
    ],
  },
  {
    id: "dv-scale-baseline-integrity",
    concept: "bar chart baseline & scale honesty",
    when: [/\b(bar|column|area|waterfall)\s+chart(s)?\b[^.!?\n;]{0,80}\b(y[- ]?axis|baseline|truncat|start(s|ing)?\s+at|scale)\b/, /\btruncat(e|ed|ing)\s+(the\s+)?(y[- ]?axis|baseline|bar\s+chart)\b/, /\b(bar|column)\s+chart(s)?\s+(on\s+a\s+)?log(arithmic)?\s+(scale|axis)\b/],
    requires: [
      { slug: "zero-baseline-truncated-axis", severity: "critical", coveredBy: [/\bzero[- ]baseline\b/, /\bstart(s|ing)?\s+(all\s+)?(bar|column|area|waterfall)(\s+charts?)?\s+at\s+zero\b/, /\banchor(s|ed|ing)?\s+(all\s+)?(bars?|columns?|waterfall|area)(\s+charts?)?\s+at\s+zero\b/, /\bymin\s*=\s*0\b/], riskIfOmitted: "Truncating a bar or waterfall y-axis breaks length proportionality and turns a tiny 2% variance into a deceptive visual cliff.", constraintToAdd: "Anchor all bar, column, area, and waterfall charts strictly at zero, and switch to a clearly labeled line, dot, or zero-anchored delta chart for narrow non-zero ranges.", acceptanceCriterion: "Every bar, area, and waterfall chart starts at y = 0; narrow-range metrics use position marks (lines/dots) with explicit range annotation." },
      { slug: "logarithmic-vs-linear-scales", severity: "recommended", coveredBy: [/\blog(arithmic|10)?\s+(dot|line)\s+(chart|plot|scale)\b/, /\bsymlog\b/, /\blinear\s+zero[- ]anchored\s+axis\b/, /\bexplicit\s+power[- ]of[- ]ten\s+ticks\b/], riskIfOmitted: "Drawing bars on a log scale or silently dropping zeros distorts magnitude, while forcing multi-decade growth onto a linear scale flattens early trends.", constraintToAdd: "Use log scales with dots or lines and explicit power ticks for multiplicative multi-order spans, symlog when zeros/negatives exist, and never draw bars on a log axis.", acceptanceCriterion: "Log axes use line or dot marks with explicit power-of-10/2 ticks and zero-handling; bars appear exclusively on linear zero-anchored axes." },
    ],
  },
  {
    id: "dv-dual-axis-and-area-encoding",
    concept: "dual-axis scaling & proportional bubble area",
    when: [/\b(dual|two|secondary)\s+y[- ]?ax(is|es)\b/, /\bbubble\s+(chart|plot|map)\b[^.!?\n;]{0,80}\b(radius|area|size|scale|sqrt)\b/, /\b(scale|map)(s|ping)?\s+(circle|bubble)\s+radius\b/],
    requires: [
      { slug: "dual-axis-distortion-indexed-scale", severity: "critical", coveredBy: [/\bbase[- ]100\s+index(ed|ing)?\b/, /\bindexed\s+normaliz(ation|ed)\b/, /\bstacked\s+(single[- ]axis\s+)?(small\s+multiples|panels)\b/, /\bshared\s+x[- ]axis\s+panels\b/], riskIfOmitted: "Independent dual y-axes let arbitrary range bounds fabricate fake line crossings and spurious correlations across incompatible units.", constraintToAdd: "Replace independent dual y-axes with vertically stacked single-axis panels sharing one x-axis, base-100 indexed normalization, or a scatterplot.", acceptanceCriterion: "Multi-unit comparisons use stacked shared-x panels or base-100 indexed series with zero independent dual y-axes." },
      { slug: "lie-factor-area-distortion", severity: "critical", coveredBy: [/\b(?:radius|r\s*=|bubble|circle|symbol)\b[^.!?\n;]{0,40}\bsqrt\s*\(/, /\bsquare\s+root\s+of\s+(?:the\s+)?(?:value|metric|area)\b/, /\bscalesqrt\b/, /\blie\s+factor\b[^.!?\n;]{0,40}\b(?:0\.95|1\.0)\b/, /\barea[- ]proportional\b/], riskIfOmitted: "Mapping numeric values linearly to bubble radius squares visual area so a 2x increase looks 4x larger (Lie Factor = 3.0 on % change).", constraintToAdd: "Map quantitative values to 2D bubble/circle area via radius proportional to sqrt(value) and keep Lie Factor within 0.95-1.05 with zero 3D perspective.", acceptanceCriterion: "All bubble and proportional-symbol marks use sqrt(value) radius scaling with verified area proportionality (Lie Factor 0.95-1.05)." },
    ],
  },
  {
    id: "dv-color-palette-and-a11y",
    concept: "chart color palettes & visualization accessibility",
    when: [/\b(chart|heatmap|choropleth|plot|graph|visualization)\b[^.!?\n;]{0,80}\b(rainbow|jet\s+colormap|viridis|cividis|okabe[- ]ito|colorblind|palette|alt[- ]?text|screen[- ]reader)\b/, /\b(rainbow|jet)\s+(color\s*map|palette|scale)\b/],
    requires: [
      { slug: "data-color-palettes-viridis", severity: "critical", coveredBy: [/\b(viridis|cividis|inferno|magma|okabe[- ]ito|paul\s+tol)\b/, /\bperceptually\s+uniform\s+(sequential|color)\b/, /\bzero[- ]centered\s+diverging\b/], riskIfOmitted: "Rainbow/jet colormaps inject false perceptual luminance bands, and red-green-only palettes fail ~8% of male viewers and grayscale printing.", constraintToAdd: "Match palette type to data semantics using Viridis/Cividis for sequential scales, zero-centered diverging ramps, and <= 6-8 Okabe-Ito hues for categories.", acceptanceCriterion: "Continuous ramps use Viridis/Cividis, diverging ramps anchor at midpoint, and categorical legends stay <= 7 Okabe-Ito hues verified in deuteranopia and grayscale." },
      { slug: "accessible-data-visualization-a11y", severity: "critical", coveredBy: [/\b4[- ]part\s+alt[- ]?text\b/, /\balt[- ]?text\s+(summary|formula)\b/, /\b(pattern|dash|shape)\s+(fill|redundancy)\b/, /\bhtml\s+data\s+table\s+(fallback|toggle)\b/, /\bkeyboard\s+(focus|traversal|arrow[- ]key)\b/], riskIfOmitted: "Unlabeled SVG/Canvas charts and color-only encodings exclude screen-reader, keyboard-only, low-vision, and colorblind readers.", constraintToAdd: "Ship every chart with 4-part alt text, >= 4.5:1 text and >= 3:1 mark contrast, non-color redundancy (direct labels/dashes/patterns), keyboard traversal, and an HTML data table toggle.", acceptanceCriterion: "Chart passes WCAG AA (>= 4.5:1 text, >= 3:1 marks), provides structured alt text, supports arrow-key navigation, and exposes a semantic HTML data table." },
    ],
  },
  {
    id: "dv-distribution-and-uncertainty",
    concept: "distribution shape & forecast uncertainty visualization",
    when: [/\b(dynamite\s+plot(s)?|raincloud|beeswarm|hypothetical\s+outcome)\b/, /\b(boxplot|violin\s+plot|error\s+bars?)\b[^.!?\n;]{0,80}\b(chart|plot|visual|deck|report|bimodal|whisker|mean\s+bar|se|sd|ci)\b/, /\b(chart|plot|visual)\b[^.!?\n;]{0,80}\b(unlabeled\s+error\s+bars?|solid\s+mean\s+bar|within[- ]the[- ]bar)\b/],
    requires: [
      { slug: "distribution-plots-bimodality", severity: "recommended", coveredBy: [/\braincloud\b/, /\bbeeswarm\b/, /\bhalf[- ]violin\b/, /\bjittered\s+(strip|points|dots)\b/, /\bhistogram\b[^.!?\n;]{0,40}\bbinwidth\b/], riskIfOmitted: "Bare boxplots and mean-bar plots hide bimodal peaks, skew, and unequal sample sizes behind identical summary statistics.", constraintToAdd: "Reveal raw distribution shape and group sample sizes (n) with raincloud plots, beeswarms, or sensitivity-checked histograms instead of bare boxplots or mean bars.", acceptanceCriterion: "Group comparisons display empirical shape (raincloud/beeswarm/histogram) with explicit group sample size n labeled." },
      { slug: "uncertainty-error-visualization", severity: "critical", coveredBy: [/\bgraded\s+(quantile|confidence|prediction)\s+(fan|band|interval)\b/, /\b50%\s*\/\s*80%\s*\/\s*95%\b/, /\bhypothetical\s+outcome\s+plot(s)?\b/, /\bexplicit(ly)?\s+label(s|ed|ing)?\s+(the\s+)?(interval\s+type|sd\s+vs\s+se|95%\s+ci|prediction\s+interval)\b/], riskIfOmitted: "Unlabeled error bars confuse standard error with 95% intervals, and solid bars with whiskers trigger within-the-bar probability bias.", constraintToAdd: "Plot uncertainty on point or line marks with graded multi-level intervals (50%/80%/95%) or Hypothetical Outcome Plots and explicitly label what the interval measures.", acceptanceCriterion: "Every uncertainty interval is drawn on point/line geometry with explicit interval-type labeling (CI, prediction interval, SD, or SE) and graded quantile bands or HOP draws." },
    ],
  },
  {
    id: "dv-choropleth-and-aggregation",
    concept: "choropleth map normalization & visual aggregation honesty",
    when: [/\bchoropleth\b|\bcartogram\b|\btile\s+grid\s+map\b/, /\b(state|county|regional)\s+map\b[^.!?\n;]{0,80}\b(raw|orders?|users?|population|normalize|rate|per\s+100k|area\s+bias)\b/, /\b(histogram|monthly|weekly)\s+(chart|bar|line)\b[^.!?\n;]{0,80}\b(bin\s*width|maup|partial\s+(current\s+)?(week|month)|incomplete\s+(trailing\s+)?period)\b/],
    requires: [
      { slug: "choropleth-area-bias-cartograms", severity: "critical", coveredBy: [/\bper[- ]?(100k|capita)\b/, /\bpopulation[- ]normaliz(ed|ation)\b/, /\btile[- ]grid\s+map\b/, /\bhex(agonal)?\s+(tile\s+grid|cartogram)\b/, /\bequal[- ]area\s+(projection|tile)\b/], riskIfOmitted: "Shading geographic polygons by raw totals produces a population map while letting sprawling low-population land areas visually drown dense small regions.", constraintToAdd: "Normalize choropleth values to per-capita or eligible-denominator rates, use equal-area projections or hex tile grids, and fall back to sorted bars when spatial adjacency is secondary.", acceptanceCriterion: "Choropleth fills represent denominator-normalized rates (never raw totals) on an equal-area projection or uniform hex/square tile grid." },
      { slug: "aggregation-honesty-binning-maup", severity: "recommended", coveredBy: [/\bbinwidth\s+sensitivity\b/, /\bmultiple\s+bin\s*widths?\b/, /\b(exclude|dash)(s|ed|ing)?\s+incomplete\s+(trailing\s+)?periods?\b/, /\bmaup\b/, /\bfacet(ed|ing)?\s+by\s+(mix|segment)\b/], riskIfOmitted: "Unchecked bin widths, spatial boundary choices (MAUP), incomplete trailing periods, and blended mix shifts fabricate cliffs or Simpson's reversals.", constraintToAdd: "Verify histogram binwidth and spatial MAUP sensitivity, dash or exclude incomplete trailing periods, and check aggregate trends against mix-stratified small multiples.", acceptanceCriterion: "Incomplete trailing periods are dashed or excluded, bin/spatial sensitivity is verified, and subgroup small multiples rule out Simpson's reversals." },
    ],
  },
  {
    id: "dv-spaghetti-and-dashboard-hierarchy",
    concept: "multi-series clarity & executive dashboard layout",
    when: [/\b(spaghetti\s+(line\s+)?chart|small\s+multiples|trellis\s+chart)\b/, /\b(executive|kpi)\s+dashboard\b[^.!?\n;]{0,80}\b(speedometer|radial\s+gauge|bullet\s+graph|sparkline|1[0-9]\s+charts|wall\s+of\s+(charts|metrics)|1[0-9][- ]slice\s+pie)\b/, /\b(10|12|15|20)\s+(bright\s+|colored\s+)?(lines?|series)\s+on\s+(one|a\s+single)\s+(overlapping\s+)?(line\s+)?chart\b/],
    requires: [
      { slug: "small-multiples-vs-spaghetti", severity: "critical", coveredBy: [/\bsmall\s+multiples\b/, /\btrellis\b/, /\bfaceted\s+(line\s+)?panels?\b/, /\bshared\s+y[- ]?axis\b[^.!?\n;]{0,40}\bghost\b/], riskIfOmitted: "Overlaying 10+ colored lines on one plot creates an unreadable spaghetti tangle where only hover tooltips can decode individual trends.", constraintToAdd: "Replace > 4-5 overlapping lines with sorted small multiples sharing locked axes and faint gray ghost peer lines.", acceptanceCriterion: "Multi-series views with > 5 series use metric-sorted small multiples with locked y-scales and muted peer ghost curves." },
      { slug: "bullet-graphs-sparklines-kpis", severity: "recommended", coveredBy: [/\bbullet\s+graph(s)?\b/, /\binline\s+sparkline(s)?\b/, /\bperpendicular\s+target\s+(marker|tick)\b/], riskIfOmitted: "Giant radial speedometer gauges waste executive viewport to show a single uncontextualized value with no trend history.", constraintToAdd: "Replace circular speedometer gauges with compact zero-anchored bullet graphs (muted gray range bands + target tick) and inline sparklines inside KPI rows.", acceptanceCriterion: "KPI scorecards show actual, target marker, qualitative gray zones, and inline trend sparklines with zero radial gauges." },
    ],
  },
  {
    id: "dv-large-dataset-and-responsive",
    concept: "large-dataset browser rendering & mobile chart reflow",
    when: [/\b(svg|canvas|webgl)\b[^.!?\n;]{0,80}\b(10k|50k|80k|100k|50,000|100,000|scatter|overplot|hexbin|dom\s+nodes|quadtree)\b/, /\b(mobile|responsive)\s+(chart|visualization|dataviz|svg)\b[^.!?\n;]{0,80}\b(viewbox|shrink|hover[- ]only|touch\s+tooltip|transpose|reflow)\b/],
    requires: [
      { slug: "svg-canvas-webgl-rendering-thresholds", severity: "critical", coveredBy: [/\bcanvas\s+2d\b/, /\bwebgl\b/, /\bquadtree\b/, /\bhybrid\s+(canvas|webgl)\b[^.!?\n;]{0,50}\bsvg\s+overlay\b/, /\blttb\b|\bhexbin\b/], riskIfOmitted: "Mounting tens of thousands of SVG DOM nodes locks the browser main thread and destroys interactive brushing and hover smoothness.", constraintToAdd: "Keep SVG under ~3k marks, move 3k-50k marks to Canvas 2D + quadtree hit-testing, and use WebGL or server/LTTB/hexbin aggregation above 50k with an SVG/HTML axis and a11y overlay.", acceptanceCriterion: "Charts exceeding 3k marks render data marks via Canvas/WebGL or hexbin/LTTB aggregation while keeping axes and ARIA summaries in a lightweight overlay at 60 fps." },
      { slug: "responsive-visualization-mobile-reflow", severity: "recommended", coveredBy: [/\bresizeobserver\b/, /\btranspose(s|d|ing)?\b[^.!?\n;]{0,35}\bhorizontal\s+bars?\b/, /\btap\s+scrub(ber|bing)?\b/, /\bdocked\s+(top\s+)?readout\b/, /\blabel\s+collision\s+(pruning|avoidance)\b/], riskIfOmitted: "Shrinking a desktop SVG via CSS viewBox makes mobile text microscopic, and mouseover-only tooltips fail completely on touch screens.", constraintToAdd: "Recompute responsive charts at native CSS pixels via ResizeObserver, transpose narrow vertical bars to horizontal, prune label collisions, and dock tap-scrub readouts above the plot.", acceptanceCriterion: "Mobile charts maintain >= 12 px native text, 0 label overlaps, horizontal narrow bars, and unobstructed top-docked touch readouts." },
    ],
  },
  {
    id: "gamedev-fixed-timestep-loop",
    concept: "real-time game loop & physics simulation stepping",
    when: [/\b(game|physics|simulation)\s+(loop|tick|update|step)\b/, /\b(variable|raw)\s+(frame\s+)?delta\s*time\b/, /\brequestanimationframe\b[^.!?\n;]{0,80}\b(physics|velocity|gravity|collision)\b/],
    requires: [
      { slug: "fixed-timestep-frame-interpolation", severity: "critical", coveredBy: [/\bfixed[- ]timestep\b/, /\bfixed\s+dt\b[^.!?\n;]{0,80}\baccumulator\b/, /\baccumulator\b[^.!?\n;]{0,80}\b(clamp|spiral\s+of\s+death)\b/, /\binterpolat\w*\s+(previous|prev)\s+(and|&)\s+(current|curr)\s+(state|pose|transform)\b/], riskIfOmitted: "Stepping physics with variable frame deltaTime makes jump heights, gravity, and collision tunneling depend on display refresh rate, and an unclamped accumulator triggers a Spiral of Death after any hitch.", constraintToAdd: "Step simulation on a fixed dt accumulator (e.g., 1/60 s), clamp incoming frame deltas at 100–250 ms against the Spiral of Death, and interpolate previous and current states for rendering.", acceptanceCriterion: "Simulation runs at a fixed dt with a bounded frame-delta clamp and interpolates visual transforms cleanly across 60 Hz and 144 Hz displays." },
    ],
  },
  {
    id: "gamedev-zero-gc-hot-loop",
    concept: "hot-loop particle, projectile, or entity memory management",
    when: [/\b(particle|projectile|bullet|enemy|entity)\s+(spawner|system|emitter)\b/, /\b(per[- ]frame|every\s+frame|hot\s+game\s+loop)\b[^.!?\n;]{0,80}\b(allocat\w*|gc|heap|spawn\w*|new\s+)\b/, /\b(allocat\w*|instantiat\w*|creat\w*|spawn\w*)\s+new\s+[^.!?\n;]{0,50}\b(every|each|per)\s+frame\b/],
    requires: [
      { slug: "object-pooling-arena-allocators", severity: "critical", coveredBy: [/\bobject\s+pool(ing|s)?\b|\bpreallocated\s+pool\b/, /\b(arena|bump|linear)\s+allocator\b/, /\bzero[- ](gc|alloc|allocation)\s+(frame|hot\s+loop|budget)\b/, /\bfree[- ]list\b[^.!?\n;]{0,80}\brecycl\w*\b/], riskIfOmitted: "Heap-allocating short-lived particles, projectiles, or scratch vectors every frame fragments memory and triggers stop-the-world GC hitches inside the 16.67 ms frame budget.", constraintToAdd: "Use fixed-capacity preallocated object pools with explicit reset and exhaustion policies for spawned entities, plus an O(1)-reset per-frame scratch arena for transient lists.", acceptanceCriterion: "Steady-state gameplay soak tests allocate zero bytes per frame in the hot update and render loops." },
    ],
  },
  {
    id: "gamedev-draw-call-batching",
    concept: "rendering large scene object counts & GPU draw submission",
    when: [/\b(draw\s+calls?|gpu\s+submission|render\s+loop)\b[^.!?\n;]{0,80}\b(meshes?|sprites?|foliage|trees?|crowds?|props?|thousands)\b/, /\brender(ing)?\s+(hundreds|thousands|\d{3,})\s+(of\s+)?(meshes?|sprites?|trees?|foliage|props?|enemies)\b/],
    requires: [
      { slug: "draw-call-batching-gpu-instancing", severity: "critical", coveredBy: [/\bgpu\s+instancing\b|\bdrawindexedinstanced\b|\bmultidrawindirect\b/, /\bdraw[- ]call\s+batching\b|\bmaterial[- ]sorted\s+batch\w*\b/, /\btexture\s+(atlas|array)s?\b/], riskIfOmitted: "Issuing one draw call and material bind per prop or tree saturates the single-threaded CPU graphics driver long before the GPU reaches full utilization.", constraintToAdd: "Sort draws by pipeline and material state, collapse repeated meshes into GPU instanced buffers or indirect draws, and pack textures into texture arrays or guttered atlases.", acceptanceCriterion: "Repeated scene props render via GPU instancing or batched buffers within the target draw-call budget." },
      { slug: "lod-frustum-occlusion-culling", severity: "recommended", coveredBy: [/\bfrustum\s+culling\b/, /\bocclusion\s+culling\b|\bhi[- ]z\b/, /\blevel\s+of\s+detail\b|\blod\s*(chains?|tiers?|hysteresis)\b/], riskIfOmitted: "Submitting off-screen, wall-occluded, or full-resolution distant meshes wastes vertex shading and causes severe sub-pixel quad overdraw.", constraintToAdd: "Apply frustum culling, occlusion culling (PVS or Hi-Z), and screen-coverage LOD tiers with hysteresis bands before GPU submission.", acceptanceCriterion: "Off-screen and occluded objects are culled pre-draw and distant meshes step down cleanly through LOD tiers without popping." },
    ],
  },
  {
    id: "gamedev-pso-shader-warmup",
    concept: "explicit graphics API shader compilation & pipeline state management",
    when: [/\b(vulkan|dx12|directx\s*12|metal|webgpu)\b[^.!?\n;]{0,80}\b(shaders?|pipelines?|psos?|materials?|variants?)\b/, /\bshader\s+(compilation|variants?|permutations?|stutter|pipelines?)\b/],
    requires: [
      { slug: "shader-compilation-stutter-pso-warmup", severity: "critical", coveredBy: [/\bpso\s+(warmup|warm[- ]up|precache|precompil\w*|cache)\b/, /\bprecompil\w*\s+(shaders?|pipelines?|psos?)\b/, /\b(vkpipelinecache|id3d12pipelinelibrary|binary\s+pipeline\s+cache)\b/, /\bprune\s+shader\s+(variants?|permutations?)\b/], riskIfOmitted: "Compiling Vulkan, DX12, Metal, or WebGPU Pipeline State Objects lazily on first draw stalls the render thread for 50–300 ms during live gameplay.", constraintToAdd: "Prune shader variant permutations, ship a QA-recorded PSO precache manifest, warm up pipelines asynchronously during load screens, and persist the driver binary cache.", acceptanceCriterion: "Cold-cache playthroughs incur zero synchronous PSO compilation hitches during active gameplay." },
    ],
  },
  {
    id: "gamedev-texture-vram-compression",
    concept: "3D texture pipeline & GPU VRAM asset management",
    when: [/\b(pbr|albedo|normal|roughness|3d|game)\s+textures?\b/, /\btexture\s+(streaming|vram|atlas|memory|pipeline|assets?)\b/],
    requires: [
      { slug: "texture-compression-bcn-astc-mipmap", severity: "critical", coveredBy: [/\b(bc1|bc5|bc7|bcn|astc|etc2|ktx2|basis\s+universal)\b/, /\bblock[- ]compressed\s+textures?\b|\bgpu[- ]native\s+compression\b/, /\bmipmap\s+(chains?|streaming|generation)\b/], riskIfOmitted: "Uploading decoded PNG or JPEG bitmaps as uncompressed RGBA8 bloats VRAM 4x–8x, causing OS paging hitches or browser/mobile OOM crashes, while missing mipmaps create shimmering aliasing.", constraintToAdd: "Deliver textures in GPU-native block-compressed formats (BCn/ASTC or KTX2 Basis Universal) with linear-filtered mipmap chains and an enforced VRAM streaming budget.", acceptanceCriterion: "Runtime textures stay hardware-compressed in VRAM (BCn/ASTC/KTX2) with full mipmap chains and bounded resident memory." },
    ],
  },
  {
    id: "gamedev-server-authority-netcode",
    concept: "authoritative multiplayer game server & combat/movement netcode",
    when: [/\bmultiplayer\s+(game|shooter|server|netcode|movement|combat)\b/, /\b(game\s+server|netcode)\b[^.!?\n;]{0,80}\b(client|movement|damage|hit|sync|tick|input)\b/],
    requires: [
      { slug: "server-authority-anticheat-boundaries", severity: "critical", coveredBy: [/\bserver[- ]authoritative\b|\bauthoritative\s+(game\s+)?server\b/, /\bvalidate\s+(client\s+)?(inputs?|intent|cooldowns?|movement|damage)\s+(on\s+the\s+)?server\b/, /\bfog[- ]of[- ]war\s+(culling|interest)\b|\bserver[- ]side\s+visibility\s+culling\b/], riskIfOmitted: "Trusting client-reported damage, positions, cooldowns, or economy mutations lets modified clients forge instant-kill, teleport, or currency exploits, and replicating hidden enemies enables wallhacks.", constraintToAdd: "Accept only declarative player intent inputs from clients, validate movement speed, fire rates, hit checks, and economy updates exclusively on the authoritative server, and cull hidden fog-of-war actors server-side.", acceptanceCriterion: "Forged client damage/position packets are rejected by the server and hidden fog-of-war entities are never replicated to clients." },
      { slug: "client-side-prediction-reconciliation", severity: "recommended", coveredBy: [/\bclient[- ]side\s+prediction\b/, /\bserver\s+reconciliation\b/, /\brewind\s+(?:and|&)\s+replay\s+(?:(?:unacked|unacknowledged)\s+)?inputs?\b/], riskIfOmitted: "Waiting a full network round-trip before moving the local character makes controls feel sluggish, while naive server snaps without input replay cause jarring rubberbanding.", constraintToAdd: "Predict local movement with shared fixed-timestep code and sequenced input buffers, reconciling server mismatches by rewinding and replaying unacknowledged inputs.", acceptanceCriterion: "Local movement responds immediately at 100 ms RTT and reconciles server corrections by replaying newer buffered inputs smoothly." },
    ],
  },
  {
    id: "gamedev-webgl-webgpu-lifecycle",
    concept: "browser WebGL / WebGPU 3D canvas lifecycle & resource cleanup",
    when: [/\b(webgl|webgl2|webgpu)\b[^.!?\n;]{0,80}\b(canvas|viewport|scene|renderer|context|device|browser)\b/, /\bbrowser\s+3d\s+(viewer|canvas|viewport|renderer)\b/],
    requires: [
      { slug: "webgl-webgpu-browser-context-loss", severity: "critical", coveredBy: [/\bwebglcontextlost\b|\bdevice\.lost\b|\bcontext[- ]loss\s+(handler|recovery)\b/, /\bmath\.min\([^)]{0,40}devicepixelratio[^)]{0,20}2\)|\bcap\s+(dpr|devicepixelratio)\b/, /\bexplicit(ly)?\s+dispos(e|ing)\b[^.!?\n;]{0,60}\b(gpu|buffers?|textures?|unmount)\b/], riskIfOmitted: "Ignoring browser GPU context/device loss leaves users on a permanent black canvas after sleep or tab eviction, uncapped DPR explodes mobile fill rate, and undisposed GPU resources leak VRAM across SPA route changes.", constraintToAdd: "Attach webglcontextlost/restored or WebGPU device.lost recovery handlers backed by an asset manifest, cap devicePixelRatio at 2, pause off-screen loops, and dispose every GPU buffer and texture on unmount.", acceptanceCriterion: "Simulated WEBGL_lose_context recovery restores rendering cleanly, DPR is capped at 2, and route-unmount soak tests show zero VRAM growth." },
    ],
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
  /** When set, skip a match when an affirmed (non-negated) clause in the same sentence states the safeguard. */
  unlessSentenceAffirms?: RegExp;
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
  // Deepened flagship domains anti-patterns
  { slug: "opportunity-sizing-tam-sam-som", pattern: /\b(capture|capturing|win|winning|get|getting|take|taking) (just |only )?\d+(\.\d+)?% of (the |a |an |this )?[a-z -]*market\b/, risk: "Claiming a small share of a headline market skips every serviceability and adoption assumption.", fix: "Build SOM bottom-up from countable reachable accounts, observed adoption and contract value." },
  { slug: "human-in-the-loop-ux-handoff", pattern: /\b(?:without|with\s+no|no)\s+(?:any\s+|an?\s+)?(?:human\s+|manual\s+|human[- ]in[- ]the[- ]loop\s+)?(?:review(?:\s+queue)?|approval(?:\s+(?:step|queue|tier))?|confirmation|human[- ]in[- ]the[- ]loop)\b/, risk: "Irreversible AI actions run with no review tier, so one misread becomes a customer-facing incident.", fix: "Route irreversible or low-confidence actions to a designed review step; auto-apply only reversible, high-confidence ones.", ignoreNegation: true, requiresAnyRule: ["pm-ai-autonomy"] },
  { slug: "human-in-the-loop-ux-handoff", pattern: /\bautomatically (send|sends|issue|issues|refund|refunds|delete|deletes)\b/, risk: "Irreversible AI actions run with no review tier, so one misread becomes a customer-facing incident.", fix: "Route irreversible or low-confidence actions to a designed review step; auto-apply only reversible, high-confidence ones.", requiresAnyRule: ["pm-ai-autonomy"], unlessSentenceAffirms: /\b(?:human[- ]in[- ]the[- ]loop|review\s+queue|approval\s+(?:step|queue|tier)|autonomy\s+tier|suggest(?:ion)?\s+mode)\b/i },
  { slug: "xss-csp-trusted-types-sanitization", pattern: /dangerouslysetinnerhtml[^.]{0,60}(raw|directly|unsanitized|regex)|replace\(\/<script|script-src[^.]{0,60}unsafe-inline/, risk: "Inserting unsanitized or regex-stripped HTML into DOM sinks or enabling `unsafe-inline` in CSP leaves the application open to XSS.", fix: "Sanitize HTML with DOMPurify at the sink, enforce nonce-based Strict CSP without `unsafe-inline`, and enable Trusted Types." },
  { slug: "request-race-abort-controller", pattern: /\bwithout\s+(?:an?\s+)?(?:abortcontroller|request\s+cancellation|cancel(?:ling|ing)?|abort(?:ing)?)\b/, risk: "Uncancelled search-as-you-type fetches race across the network and let slower stale responses overwrite newer results.", fix: "Debounce outbound queries and pass an AbortController signal that aborts prior in-flight requests on every change.", ignoreNegation: true, requiresAnyRule: ["fe-fetch-race-cancel"] },
  { slug: "focus-trap-inert-modal-dialog", pattern: /leave(s|ing)?\s+background\s+buttons\s+focusable|modal\s+overlay\s+(with\s+a\s+div|backdrop)[^.]{0,60}leaving\s+background/, risk: "Custom div modals without `inert` or focus trapping let keyboard users tab into hidden background controls.", fix: "Use native `<dialog>.showModal()` or mark background roots `inert` and restore focus to the trigger on close." },
  { slug: "focus-trap-inert-modal-dialog", pattern: /\bwithout\s+(?:an?\s+)?(?:inert|focus\s+trap(?:ping)?)\b/, risk: "Custom modals without `inert` or focus trapping let keyboard users tab into hidden background controls.", fix: "Use native `<dialog>.showModal()` or mark background roots `inert` and restore focus to the trigger on close.", ignoreNegation: true, requiresAnyRule: ["fe-modal-focus-trap"] },
  { slug: "layout-shift-aspect-ratio-reservation", pattern: /dimensionless\s+`?<img>`?|inject(s|ing)?\s+(a\s+)?(promo|cookie|announcement)\s+banner\s+(above|at\s+the\s+top)/, risk: "Images without intrinsic dimensions and top banners injected after load shift visible content and fail CLS.", fix: "Set explicit width/height or CSS `aspect-ratio` on media and render banners as overlays or SSR-reserved slots." },
  { slug: "layout-shift-aspect-ratio-reservation", pattern: /\bwithout\s+(?:explicit\s+)?width\s+or\s+height\b/, risk: "Images rendered without width or height shift layout when they load and fail CLS.", fix: "Set explicit width/height or CSS `aspect-ratio` on media and reserve async slot geometry.", ignoreNegation: true, requiresAnyRule: ["fe-cls-media-reservation"] },
  { slug: "web-workers-off-main-thread", pattern: /parse\s+(a\s+)?(\d+\s*mb|large|huge)\s+(csv|json)\s+synchronous(ly)?\s+on\s+the\s+(browser\s+)?main\s+thread/, risk: "Parsing multi-megabyte files synchronously on the main thread freezes scrolling, typing, and clicks.", fix: "Move heavy file parsing into a Web Worker and pass binary payloads via Transferable ArrayBuffers." },
  { slug: "websocket-sse-client-reconnection", pattern: /reconnect(s|ing)?\s+immediately\s+(in\s+a\s+)?fixed[- ]interval\s+(1[- ]?s|loop)|fixed\s+1[- ]?second\s+reconnect\s+loop/, risk: "Synchronized fixed-interval WebSocket reconnects hammer the backend in a thundering herd after every deploy.", fix: "Use capped exponential backoff with full jitter, heartbeats, and cursor replay on reconnect." },
  { slug: "error-boundaries-graceful-recovery", pattern: /single\s+root[- ]only\s+error\s+boundary/, risk: "A single root-only error boundary lets one crashing secondary widget white-screen the entire page.", fix: "Isolate routes and risky widgets in granular Error Boundaries with `resetKeys`, Retry fallbacks, and error telemetry." },
  { slug: "error-boundaries-graceful-recovery", pattern: /\bwithout\s+(?:any\s+)?error\s+boundar(y|ies)\b/, risk: "Missing error boundaries let one crashing secondary widget white-screen the entire page.", fix: "Isolate routes and risky widgets in granular Error Boundaries with `resetKeys`, Retry fallbacks, and error telemetry.", ignoreNegation: true },
  { slug: "ime-composition-keyboard-handling", pattern: /submit(s|ting)?\s+on\s+bare\s+enter\s+directly/, risk: "Triggering send/submit on bare Enter breaks Japanese, Chinese, and Korean IME confirmation.", fix: "Ignore Enter while `event.isComposing || event.keyCode === 229` is true." },
  { slug: "ime-composition-keyboard-handling", pattern: /\bwithout\s+checking\s+(?:iscomposing|composition(?:\s+state)?)\b/, risk: "Triggering send/submit on Enter without checking `isComposing` breaks Japanese, Chinese, and Korean IME confirmation.", fix: "Ignore Enter while `event.isComposing || event.keyCode === 229` is true.", ignoreNegation: true },
  { slug: "multi-tenant-row-level-security", pattern: /where\s+tenant_id\s+in\s+application\s+code\s+only|session[- ]level\s+set\s+app\.tenant_id\s+(through|behind)\s+pgbouncer/, risk: "Relying only on application WHERE filters or session-level tenant settings behind a transaction pooler leaks customer data across tenants.", fix: "Enable FORCE ROW LEVEL SECURITY with SET LOCAL app.tenant_id inside each transaction under a non-owner role." },
  { slug: "multi-tenant-row-level-security", pattern: /\bwithout\s+(?:enabling\s+)?(?:postgres\s+)?(?:rls|row[- ]level\s+security)\b/, risk: "Omitting forced Postgres RLS lets any query that misses a WHERE filter leak customer data across tenants.", fix: "Enable FORCE ROW LEVEL SECURITY with SET LOCAL app.tenant_id inside each transaction under a non-owner role.", ignoreNegation: true },
  { slug: "jwt-validation-revocation-pitfalls", pattern: /trust(s|ing)?\s+the\s+(jwt\s+)?alg\s+header|skip(s|ping)?\s+(the\s+)?(aud|audience)\s+check/, risk: "Trusting the token alg header or skipping audience checks enables forged or cross-service token replay.", fix: "Pin an algorithm allowlist, verify JWKS signatures plus iss/aud/exp claims, and keep access tokens short-lived with a jti denylist." },
  { slug: "jwt-validation-revocation-pitfalls", pattern: /\bwithout\s+verifying\s+(?:the\s+)?(?:jwt|token|signature)\b|\bwith\s+no\s+(?:token\s+|jwt\s+)?revocation\b/, risk: "Decoding JWTs without verifying signatures or issuing non-revocable long-lived tokens enables forged or stolen token replay.", fix: "Verify JWKS signatures with a pinned algorithm allowlist and keep access tokens short-lived with a jti denylist.", ignoreNegation: true, requiresAnyRule: ["be-jwt-oauth-auth"] },
  { slug: "ssrf-egress-allowlist-defense", pattern: /block(s|ing)?\s+(the\s+)?strings?\s+localhost\s+and\s+169\.254|fetch(es|ing)?\s+(the\s+)?(user|customer)[- ]supplied\s+url\s+directly/, risk: "String blocklists or direct server fetches of user-supplied URLs are bypassed by DNS rebinding and redirects to reach internal services and 169.254.169.254.", fix: "Resolve DNS once, reject private/link-local IPs, connect to the checked IP through an isolated egress proxy, and require IMDSv2." },
  { slug: "ssrf-egress-allowlist-defense", pattern: /\bwithout\s+re[- ]validat(?:ing|e)\s+redirects?\b/, risk: "Following redirects without re-validating destination IPs lets attackers pivot into internal VPC services or 169.254.169.254.", fix: "Re-validate every redirect hop against private/link-local CIDR blocks through an isolated egress proxy.", ignoreNegation: true, requiresAnyRule: ["be-ssrf-user-urls"] },
  { slug: "double-entry-ledger-immutability", pattern: /update\s+wallets\s+set\s+balance\s*=\s*balance\s*[+-]|mutable\s+balance\s+column|store\s+(money|balances?)\s+as\s+float/, risk: "Updating a mutable balance column in place or storing money as float causes silent balance drift and destroys auditability.", fix: "Record immutable zero-sum double-entry transactions in integer minor units and post reversing entries for corrections." },
  { slug: "async-job-202-accepted-polling", pattern: /hold(s|ing)?\s+the\s+http\s+(request|connection)\s+open\s+for\s+(\d+\s+minutes|several\s+minutes)|synchronously\s+generate\s+the\s+\d+[- ]?(minute|second)\s+csv\s+export/, risk: "Running multi-minute exports synchronously hits gateway timeouts and triggers duplicate retries that saturate API workers.", fix: "Persist the job durably with an idempotency key, return 202 Accepted with a status resource, and process in background workers." },
  { slug: "dead-letter-queue-poison-pill", pattern: /\binfinite\s+retr(y|ies)\b|\bretry\s+failed\s+messages?\s+forever\b/, risk: "Retrying poison messages forever burns worker capacity and stalls ordered partitions or FIFO groups.", fix: "Configure maxReceiveCount to route poison messages to a monitored DLQ with error context and a rate-limited redrive tool." },
  { slug: "dead-letter-queue-poison-pill", pattern: /\b(?:without\s+a|with\s+no)\s+(?:dead[- ]letter\s+queue|dlq)\b/, risk: "Processing queues without a DLQ lets malformed messages stall partitions or burn worker capacity indefinitely.", fix: "Configure maxReceiveCount to route poison messages to a monitored DLQ with error context and a rate-limited redrive tool.", ignoreNegation: true },
  { slug: "scheduled-cron-distributed-locking", pattern: /\bcron\s+(job|task)\s+in\s+every\s+(pod|replica)\b|\buncoordinated\s+cron\s+across\s+replicas\b/, risk: "Running an uncoordinated cron expression in every pod duplicates scheduled side effects by the replica count.", fix: "Claim each slot via a unique (job_name, scheduled_for) run-ledger row so only one replica executes it." },
  { slug: "request-body-size-streaming-limits", pattern: /\bbuffer(s|ing)?\s+the\s+(entire|whole)\s+upload\s+in\s+memory\b|\bprox(y|ies|ying)\s+multi[- ]gigabyte\s+(files|uploads)\s+through\s+api\s+servers\b/, risk: "Buffering unbounded uploads in API memory or proxying multi-GB files through app servers triggers OOM kills and worker starvation.", fix: "Enforce gateway and per-route 413 limits, stream bounded uploads, and direct large files to object storage via presigned URLs." },
  { slug: "split-brain-quorum-fencing", pattern: /two[- ]node active[- ]passive[^.]{0,60}heartbeat/, risk: "A two-node active-passive heartbeat pair without quorum lets both nodes think they are primary and corrupt shared storage.", fix: "Elect leaders via a majority quorum and validate a strictly increasing fencing token atomically inside storage." },
  { slug: "split-brain-quorum-fencing", pattern: /\bwithout\s+(?:a\s+)?(?:monotonic\s+)?fencing\s+token\b/, risk: "An unfenced TTL lock lets a paused old leader wake up and corrupt shared storage.", fix: "Elect leaders via a majority quorum and validate a strictly increasing fencing token atomically inside storage.", ignoreNegation: true },
  { slug: "kubernetes-requests-limits-oomkill", pattern: /omit(ting)? (all )?(resource )?requests and limits|besteffort qos|tight cpu limit(s)?[^.]{0,60}latency[- ]sensitive|jvm -xmx[^.]{0,60}equal(s| to)? (100% of )?(the )?container memory limit/, risk: "BestEffort pods get evicted first, zero off-heap headroom triggers OOMKill 137, and tight CPU limits cause Linux CFS throttling spikes.", fix: "Set memory request == limit with runtime heap capped at 75-85%, set accurate CPU requests, and avoid tight CPU limits on latency-sensitive APIs." },
  { slug: "pod-disruption-budget-autoscaling", pattern: /minavailable:\s*100%|maxunavailable:\s*0\b/, risk: "100% minAvailable or 0 maxUnavailable deadlocks cluster upgrades and voluntary node drains.", fix: "Configure a non-blocking PDB (such as maxUnavailable: 1) paired with multi-AZ topology spread constraints." },
  { slug: "pod-disruption-budget-autoscaling", pattern: /\bwithout\s+(?:a\s+|any\s+)?(?:pod\s+disruption\s+budget|pdb)\b/, risk: "Missing PDBs let node drains evict all replicas at once.", fix: "Configure a non-blocking PDB (such as maxUnavailable: 1) paired with multi-AZ topology spread constraints.", ignoreNegation: true, requiresAnyRule: ["sys-k8s-disruption-drain"] },
  { slug: "disaster-recovery-rpo-rto-game-days", pattern: /same cloud account[^.]{0,60}mutable backups?/, risk: "Same-account mutable backups can be encrypted or deleted alongside production during an account compromise.", fix: "Store immutable cross-account backups, automate restore verification, and rehearse regional failover in quarterly game days." },
  { slug: "disaster-recovery-rpo-rto-game-days", pattern: /\b(?:never\s+(?:tested|drilled|verified)\s+(?:a\s+)?(?:real\s+)?(?:backup\s+)?(?:restore|failover)|without\s+ever\s+(?:testing|drilling|running)\s+(?:a\s+)?(?:restore|failover))\b/, risk: "Untested DR plans and backups routinely fail during real regional disasters.", fix: "Automate backup restore verification and rehearse regional failover in quarterly game days.", ignoreNegation: true },
  { slug: "tail-based-vs-head-based-sampling", pattern: /uniform [1-5]% head[- ]based sampl|head[- ]based random sampl[^.]{0,60}(drop|miss|rare)|round[- ]robin[^.]{0,60}tail[- ]sampl/, risk: "Low-rate uniform head sampling discards nearly all rare 5xx errors, and round-robin routing splits traces across tail collectors.", fix: "Use trace_id consistent hashing into tail-sampling collectors that retain 100% of errors and slow outliers." },
  { slug: "secret-rotation-short-lived-credentials", pattern: /long[- ]lived static (aws|gcp|iam) (access )?key|overwrite (a |the )?single (shared )?(db|database) password in place/, risk: "Static cloud keys risk persistent compromise if leaked, and single-slot in-place password rotation breaks running pods immediately.", fix: "Adopt OIDC workload federation for short-lived tokens and automated dual-slot overlap rotation for unavoidable secrets." },
  { slug: "secret-rotation-short-lived-credentials", pattern: /\bwithout\s+(?:a\s+)?dual[- ](?:secret|slot)\s+overlap\b/, risk: "Single-slot password rotation without overlap breaks running pods immediately.", fix: "Use automated dual-slot overlap rotation for unavoidable secrets.", ignoreNegation: true },
  { slug: "object-storage-eventual-consistency-etags", pattern: /\bblind\s+puts?\b|\bblind\s+put\s+calls?\b/, risk: "Concurrent blind PUTs to a shared object manifest silently lose updates under last-writer-wins semantics.", fix: "Use If-None-Match: * for versioned manifests or If-Match ETag conditional PUTs with retry on 412.", requiresAnyRule: ["sys-object-store-cas"] },
  { slug: "object-storage-eventual-consistency-etags", pattern: /\bwithout\s+(?:if-match|conditional\s+(?:put|write|check))\b/, risk: "Concurrent object writes without conditional ETag checks silently lose updates.", fix: "Use If-None-Match: * for versioned manifests or If-Match ETag conditional PUTs with retry on 412.", ignoreNegation: true, requiresAnyRule: ["sys-object-store-cas"] },
  { slug: "cloud-finops-egress-unit-economics", pattern: /route(s|d|ing)? (all )?(s3|dynamodb) traffic through (a )?nat gateway/, risk: "Sending high-volume S3 or DynamoDB traffic through NAT Gateways adds steep per-GB data processing fees unnecessarily.", fix: "Attach free VPC Gateway Endpoints for S3/DynamoDB and enable zone-aware routing for east-west cluster traffic." },
  { slug: "cloud-finops-egress-unit-economics", pattern: /\bwithout\s+vpc\s+(?:gateway\s+)?endpoints?\b/, risk: "Skipping VPC Gateway Endpoints routes S3/DynamoDB traffic through NAT Gateways at steep per-GB cost.", fix: "Attach free VPC Gateway Endpoints for S3/DynamoDB and enable zone-aware routing for east-west cluster traffic.", ignoreNegation: true },
  // Wave 2A domains anti-patterns
  { slug: "idor-bola-object-level-authz", pattern: /look(s|ing)?\s+up\s+(the\s+)?(invoice|order|record|document)\s+by\s+(uuid|id)\s+alone|rely(ing)?\s+on\s+unguessable\s+uuids?/, risk: "Fetching objects solely by ID or treating UUID obscurity as access control exposes cross-tenant records to any authenticated user (BOLA/IDOR).", fix: "Bind tenant_id and owner_id from the verified server-side session and include them in every read, update, and delete query." },
  { slug: "idor-bola-object-level-authz", pattern: /\bwithout\s+checking\s+(?:record\s+|object\s+)?ownership\b/, risk: "Fetching objects solely by ID or treating UUID obscurity as access control exposes cross-tenant records to any authenticated user (BOLA/IDOR).", fix: "Bind tenant_id and owner_id from the verified server-side session and include them in every read, update, and delete query.", ignoreNegation: true, requiresAnyRule: ["sec-object-level-authz-idor"] },
  { slug: "password-hashing-argon2-salting", pattern: /hash(es|ing)?\s+(user\s+)?passwords?\s+with\s+(salted\s+)?(sha[- ]?256|sha[- ]?1|md5)|single\s+static\s+(app\s+)?salt\s+for\s+all\s+passwords?/, risk: "Fast hashes like SHA-256 or MD5 and shared static salts allow GPUs to crack leaked password dumps at billions of guesses per second.", fix: "Hash passwords with memory-hard Argon2id using a unique 128-bit CSPRNG salt per user stored in PHC format." },
  { slug: "parameterized-queries-sql-injection", pattern: /interpolat(e|es|ing)\s+(the\s+)?(user|search|sort|query)(\s+\w+)?\s+(input|string|param\w*)\s+(directly\s+)?into\s+(the\s+)?(raw\s+)?sql|build(s|ing)?\s+sql\s+with\s+string\s+concatenation/, risk: "Interpolating untrusted input into SQL strings or ORDER BY clauses lets attackers inject arbitrary SQL syntax and dump or modify data.", fix: "Bind all data values via parameterized placeholders ($1/?) and map dynamic ORDER BY identifiers through a strict server-side allowlist." },
  { slug: "command-injection-argv-isolation", pattern: /subprocess\.run\([^)]*shell\s*=\s*true|child_process\.exec\([^)]*\$\{|pass(es|ing)?\s+user[- ]supplied\s+(filename|input|arg\w*)\s+to\s+(a\s+)?shell\s+command/, risk: "Interpolating user input into shell=True or child_process.exec lets shell metacharacters execute arbitrary OS commands.", fix: "Invoke binaries directly via argv arrays with shell=false, place '--' before untrusted positional arguments, and strip inherited env secrets." },
  { slug: "session-fixation-cookie-flags", pattern: /reuse(s|d|ing)?\s+(the\s+)?(pre[- ]login|guest|anonymous)\s+session\s+(id|cookie)\s+after\s+login|omit(s|ting)?\s+httponly|store\s+(auth\s+)?session\s+tokens?\s+in\s+localstorage/, risk: "Reusing pre-auth session IDs enables session fixation, while missing HttpOnly or storing session tokens in localStorage hands sessions to any XSS payload.", fix: "Mint a fresh >=128-bit session ID upon login, bind it to a __Host- HttpOnly Secure SameSite=Lax cookie, and revoke server-side on logout." },
  { slug: "container-least-privilege-non-root", pattern: /run(s|ning)?\s+(the\s+)?(production\s+)?(container|pod)\s+as\s+(root|uid\s*0)|runasnonroot\s*[:=]\s*false|mount(s|ing)?\s+\/var\/run\/docker\.sock|privileged\s*:\s*true/, risk: "Running containers as root, enabling privileged mode, or mounting docker.sock turns an application bug into a host-level compromise.", fix: "Set runAsNonRoot: true, readOnlyRootFilesystem: true, allowPrivilegeEscalation: false, drop ALL Linux capabilities, and apply RuntimeDefault seccomp." },
  { slug: "llm-output-sink-sanitization", pattern: /(pass|render|mount|insert)(s|es|ing)?\s+(raw\s+)?(llm|model)(\s+\w+){0,2}\s+(directly\s+)?into\s+(dangerouslysetinnerhtml|innerhtml)/, risk: "Mounting raw LLM output into HTML sinks without sanitization enables XSS and silent Markdown image exfiltration via prompt injection.", fix: "Disable raw HTML in Markdown, sanitize with DOMPurify, block untrusted external images, and enforce a nonce-based CSP." },
  { slug: "llm-output-sink-sanitization", pattern: /\bwithout\s+sanitiz\w*\b/, risk: "Mounting raw LLM output into HTML sinks without sanitization enables XSS and silent Markdown image exfiltration via prompt injection.", fix: "Disable raw HTML in Markdown, sanitize with DOMPurify, block untrusted external images, and enforce a nonce-based CSP.", ignoreNegation: true, requiresAnyRule: ["sec-llm-output-sink"] },
  { slug: "mcp-server-supply-chain-pinning", pattern: /npx\s+-y\s+[^\s]*mcp[^\s]*@latest|run(s|ning)?\s+(an?\s+)?unpinned\s+(community\s+)?mcp\s+server\s+(directly\s+)?on\s+(the\s+)?host/, risk: "Launching unpinned MCP servers directly on the host enables silent code or tool-description rug pulls with full access to ~/.aws and ~/.ssh.", fix: "Pin MCP server images by immutable SHA-256 digest, lock the approved tools/list hash, and run each server in a non-root sandbox.", requiresAnyRule: ["sec-mcp-supply-chain"] },
  { slug: "empty-loading-error-partial-states", pattern: /design(s|ing)?\s+only\s+the\s+(ideal|happy[- ]path|populated)(\s+populated)?\s+(state|mockup|screen)|leav(e|es|ing)\s+empty\s+and\s+error\s+states?\s+(unspecified|blank)/, risk: "Shipping only the ideal populated mockup leaves new users on blank screens and produces dead-end error fallbacks.", fix: "Specify all five states (ideal, first-run & zero-results empty, delayed loading, sparse partial, and recoverable error) before handoff." },
  { slug: "inline-form-validation-timing", pattern: /validate(s|ing)?\s+(every\s+field|inputs?)\s+eagerly\s+on\s+(every|the\s+first)\s+keystroke|disable(s|d|ing)?\s+the\s+submit\s+button\s+silently/, risk: "Premature keystroke errors nag users mid-typing, and silently disabled Submit buttons hide why the form will not send.", fix: "Validate on blur or submit first, clear flagged errors live on keystroke, and keep Submit clickable with focus on the first error." },
  { slug: "destructive-action-friction-design", pattern: /generic\s+['"]?(are\s+you\s+sure|ok\s*\/\s*cancel)['"]?\s+(dialog|modal|prompt)|autofocus(es|ed|ing)?\s+(on\s+)?(the\s+)?(red\s+)?(delete|danger|confirm)\s+button/, risk: "Generic OK/Cancel dialogs and auto-focused danger buttons invite reflexive double-Enter irreversible data loss.", fix: "Quantify blast radius, use specific verb labels, focus Cancel or a type-to-confirm input, and never autofocus Delete." },
  { slug: "wcag-contrast-non-color-cues", pattern: /red\s+border\s+only|color[- ]only\s+(error|status|border)|bare\s+red\s+(and|\/)\s*green\s+(status\s+)?dots?/, risk: "Communicating errors or statuses through color alone excludes color-blind users and violates WCAG 1.4.1.", fix: "Pair every color status or error border with an explicit icon and text label, and maintain >= 3:1 border and >= 4.5:1 text contrast." },
  { slug: "wcag-contrast-non-color-cues", pattern: /\bwithout\s+(?:icons?|labels?|text)\b/, risk: "Communicating errors or statuses without icons or text labels excludes color-blind users and violates WCAG 1.4.1.", fix: "Pair every color status or error border with an explicit icon and text label.", ignoreNegation: true, requiresAnyRule: ["ux-wcag-color-contrast-cues"] },
  { slug: "fitts-law-target-ergonomics", pattern: /place(s|ing)?\s+delete\s+(directly\s+)?(next\s+to|beside)\s+save|(16x16|16×16|20x20|20×20)\s*px\s+(bare\s+)?(icon|button|touch\s+target)/, risk: "Tiny unpadded icon targets and adjacent Delete/Save buttons trigger frequent touch mis-taps and slip errors.", fix: "Size touch hit targets to >= 44x44 px with >= 8 px gaps and separate destructive controls spatially from primary actions." },
  { slug: "semantic-vs-primitive-design-tokens", pattern: /hardcode(s|d|ing)?\s+(raw\s+)?(hex|primitive\s+)?(gray-\d+|blue-\d+|hex\s+values?)\s+(directly\s+)?(in|inside)\s+(components?|screens?)|rotat(e|ing)\s+hsl\s+hue\s+at\s+(a\s+)?fixed\s+\d+%\s+lightness/, risk: "Hardcoding raw primitive tokens in screens breaks dark mode, and fixed-lightness HSL ramps produce uneven contrast across hues.", fix: "Consume intent-named semantic tokens in components and author multi-hue color ramps in perceptually uniform OKLCH." },
  { slug: "dark-patterns-deceptive-ux", pattern: /(pre[- ]?checked|preselected)\s+(marketing|partner|add-?on|opt-?in)\s+(checkbox|box)|hide(s|ing)?\s+(the\s+)?reject\s+all\s+(button|option)|phone[- ]only\s+cancel(lation)?|confirmshaming/, risk: "Roach-motel cancel flows, hidden Reject All options, pre-checked add-ons and confirmshaming deceive users and invite regulatory penalties.", fix: "Provide symmetric click depth and visual weight for Reject/Cancel, default optional checkboxes unchecked, and use neutral copy." },
  { slug: "dcf-wacc-terminal-value-sensitivity", pattern: /terminal\s+growth\s+(rate\s+)?(of\s+)?(5|6|7|8)%|perpetual\s+growth\s+above\s+nominal\s+gdp|book[- ]value\s+weights\s+for\s+wacc|single[- ]point\s+dcf/, risk: "Setting terminal growth above nominal GDP or using book-value WACC weights produces mathematically impossible terminal values and distorted intrinsic valuation.", fix: "Use market-value WACC weights, cap perpetual terminal growth at long-run nominal GDP with explicit `g / Terminal ROIC` reinvestment, and report a WACC × growth sensitivity table." },
  { slug: "dcf-wacc-terminal-value-sensitivity", pattern: /\bwith\s+no\s+(?:wacc\s+)?sensitivity\b/, risk: "A single-point DCF with no sensitivity table hides how sensitive intrinsic value is to WACC and terminal growth.", fix: "Report a WACC × terminal-growth sensitivity table alongside the DCF base case.", ignoreNegation: true, requiresAnyRule: ["fin-dcf-valuation-model"] },
  { slug: "adjusted-ebitda-addback-scrutiny", pattern: /add(s|ing)?\s+back\s+(recurring\s+)?(stock[- ]based\s+compensation|sbc|annual\s+restructuring)|include\s+unexecuted\s+(future\s+)?synergies\s+in\s+(ltm\s+)?ebitda|treat(s|ing)?\s+ebitda\s+as\s+(free\s+)?cash\s+flow/, risk: "Treating recurring stock-based compensation, annual restructuring, or unexecuted synergies as EBITDA add-backs overstates sustainable cash earnings and understates leverage.", fix: "Reconcile Adjusted EBITDA line-by-line to GAAP EBIT and Free Cash Flow, keep SBC and recurring expenses inside costs, and disallow unexecuted synergy add-backs." },
  { slug: "accrual-vs-cash-accounting", pattern: /recogniz(e|es|ing)\s+(the\s+)?(full\s+)?(12[- ]month|annual)\s+(prepaid|upfront)\s+(contract|payment|cash)\s+as\s+revenue\s+(in\s+month\s+one|immediately|upfront)|add(s|ing)?\s+one[- ]time\s+(implementation|professional)\s+services\s+into\s+arr/, risk: "Booking prepaid annual contracts immediately as revenue violates ASC 606 accrual accounting and creates artificial profit spikes followed by margin cliffs.", fix: "Record prepaid cash into Deferred Revenue on the Balance Sheet, recognize GAAP revenue ratably under ASC 606, and exclude one-time services from ARR." },
  { slug: "liquidation-preference-waterfall", pattern: /\b(2x|3x)\s+participating\s+preferred\b|senior\s+stacked\s+liquidation\s+preference|value\s+common\s+stock\s+at\s+(the\s+)?last\s+preferred\s+(round\s+)?price/, risk: "Multiple or participating preferred stacks and senior liquidation overhangs can leave founders and employees with zero proceeds on a modest exit.", fix: "Negotiate 1x non-participating pari passu preferred stock and verify common payouts across an explicit exit-proceeds waterfall." },
  { slug: "four-zero-nine-a-strike-price-qsbs", pattern: /grant(s|ing)?\s+options\s+(off|using)\s+a\s+stale\s+409a\s+after\s+(signing\s+)?a\s+(priced\s+)?term\s+sheet|skip(s|ping)?\s+(the\s+)?(30[- ]day\s+)?83\(b\)\s+election|assume\s+unexercised\s+(isos?|options)\s+start\s+(the\s+)?qsbs\s+clock/, risk: "Issuing options below post-term-sheet FMV triggers a 20% IRC 409A penalty tax, and unexercised options or missed 83(b) filings forfeit QSBS tax-free capital gains.", fix: "Obtain a fresh independent 409A after any material financing event, file 83(b) within 30 calendar days, and exercise early to start the 5-year QSBS share clock." },
  { slug: "irr-vs-public-market-equivalent", pattern: /compare\s+(private\s+)?fund\s+irr\s+directly\s+(against|to)\s+(s&p\s*500|public)\s+cagr|pitch(es|ing)?\s+high\s+paper\s+tvpi\s+with\s+zero\s+dpi|subscription\s+(credit\s+)?line\s+to\s+boost\s+irr/, risk: "Subscription-line-boosted IRR, direct IRR-to-CAGR comparisons, and paper TVPI without cash DPI mask weak true risk-adjusted returns.", fix: "Report unlevered Net IRR, Kaplan-Schoar PME against a total-return public benchmark, and Net DPI alongside RVPI." },
  { slug: "irr-vs-public-market-equivalent", pattern: /\bwithout\s+disclosing\s+unlevered\b/, risk: "Reporting subscription-line-boosted IRR without disclosing unlevered IRR masks true fund performance.", fix: "Report unlevered Net IRR alongside levered IRR, Kaplan-Schoar PME, and Net DPI.", ignoreNegation: true, requiresAnyRule: ["fin-vc-fund-diligence"] },
  { slug: "tax-loss-harvesting-wash-sale-rule", pattern: /auto[- ]?buy(s|ing)?\s+the\s+same\s+etf\s+in\s+(an?\s+)?(roth\s+)?ira\s+(within\s+30\s+days|after\s+harvesting)|mirror(s|ing)?\s+(an?\s+)?identical\s+60\/40\s+(allocation|mix)\s+in\s+every\s+account/, risk: "Holding cash for 31 days creates severe market-timing drag, an IRA repurchase permanently destroys a harvested loss, and mirrored allocations leak ordinary-income tax.", fix: "Check the 61-day wash-sale window across all household and IRA accounts, swap immediately into a distinct-index ETF, and optimize asset location across accounts." },
  { slug: "tax-loss-harvesting-wash-sale-rule", pattern: /\bsit(s|ting)?\s+in\s+cash\s+for\s+31\s+days\b/, risk: "Holding cash for 31 days to avoid a wash sale creates severe market-timing drag.", fix: "Swap immediately into a distinct-index ETF rather than sitting in cash for 31 days." },
  { slug: "purged-embargoed-kfold-cv", pattern: /\bstandard\s+k[- ]?fold\b[^.]{0,80}\b(return|trading|backtest|alpha|label)/, risk: "Using standard K-Fold without purging overlapping label spans or embargoing trailing rows leaks future returns across fold boundaries.", fix: "Use Purged & Embargoed K-Fold CV (or CPCV) keyed by each observation's [t0, t1] label interval." },
  { slug: "purged-embargoed-kfold-cv", pattern: /\bwithout\s+purg(ing|e)\b|\bno\s+embargo\b/, risk: "Using standard K-Fold without purging overlapping label spans or embargoing trailing rows leaks future returns across fold boundaries.", fix: "Use Purged & Embargoed K-Fold CV (or CPCV) keyed by each observation's [t0, t1] label interval.", ignoreNegation: true, requiresAnyRule: ["qt-backtest-validation"] },
  { slug: "point-in-time-survivorship-free-data", pattern: /\btoday'?s\s+(s&p\s*500|russell\s*2000|index)\s+(constituents?|tickers?|members?)\b|\bactive[- ]only\s+(tickers?|stocks?|universe)\b|\bjoin(s|ing)?\s+filings?\s+on\s+(fiscal\s+)?(quarter|period)[- ]end\b/, risk: "Backtesting on today's surviving constituents or joining financial statements on fiscal quarter-end inflates returns via survivorship and lookahead bias.", fix: "Use point-in-time historical constituent rosters with delisting returns and ASOF-join filings on public announcement timestamps." },
  { slug: "transaction-cost-borrow-fee-modeling", pattern: /\bzero[- ]cost\s+(shorting|fills?|execution)\b|\b(omit|skip|ignor)(e|es|ing|s|ting|ping)?\s+(short\s+)?borrow\s+fees?\b/, risk: "Simulating midpoint fills with zero spread, impact, or short borrow fees masks massive live execution and stock-loan drag.", fix: "Subtract half-spread, ADV-scaled market impact, commissions, financing, and historical short-borrow fees, then run a 2x cost stress test." },
  { slug: "transaction-cost-borrow-fee-modeling", pattern: /\bwith\s+no\s+(?:spread|slippage|borrow|cost)\b/, risk: "Simulating fills with no spread, slippage, or borrow cost masks live execution drag.", fix: "Subtract half-spread, ADV-scaled market impact, commissions, financing, and historical short-borrow fees, then run a 2x cost stress test.", ignoreNegation: true, requiresAnyRule: ["qt-execution-tca"] },
  { slug: "kelly-criterion-fractional-sizing", pattern: /\bfull\s+kelly\s+(on|from|using)\s+(raw\s+)?(in[- ]sample\s+)?backtest\b|\bfixed\s+notional\s+across\s+all\s+volatilit|\buncapped\s+leverage\b/, risk: "Applying unshrunk full Kelly from noisy backtest stats or running uncapped leverage pushes portfolios past the 2x Kelly ruin cliff.", fix: "Cap exposure with fractional Kelly (0.25x–0.5x) or lagged volatility targeting plus a hard gross leverage ceiling." },
  { slug: "drawdown-circuit-breaker-kill-switch", pattern: /\brisk\s+limits?\s+only\s+inside\s+the\s+strategy\s+script\b|\bnaked\s+market\s+orders?\b/, risk: "Omitting independent pre-trade collars and automated kill switches lets a stale feed or runaway loop destroy account equity in seconds.", fix: "Place deterministic pre-trade caps, price collars, stale-feed halts, and a cancel-all kill switch in an independent risk gateway." },
  { slug: "drawdown-circuit-breaker-kill-switch", pattern: /\bwithout\s+(?:a\s+)?(?:kill[- ]switch|pre[- ]trade\s+risk|price\s+collars?)\b|\bwith\s+no\s+(?:price\s+)?collar\b/, risk: "Omitting independent pre-trade collars and automated kill switches lets a stale feed or runaway loop destroy account equity in seconds.", fix: "Place deterministic pre-trade caps, price collars, stale-feed halts, and a cancel-all kill switch in an independent risk gateway.", ignoreNegation: true, requiresAnyRule: ["qt-live-bot-safety"] },
  { slug: "statistical-arbitrage-cointegration", pattern: /\bselect(s|ing)?\s+pairs?\s+by\s+(highest\s+)?(pearson\s+)?price\s+correlation\b|\bprice[- ]level\s+correlation\b/, risk: "Picking pairs by raw price correlation captures spurious random-walk co-movement that diverges permanently out of sample.", fix: "Screen pairs with out-of-sample Engle-Granger/Johansen cointegration tests, OU half-life bounds, and causal dynamic hedge ratios.", requiresAnyRule: ["qt-stat-arb-pairs"] },
  { slug: "statistical-arbitrage-cointegration", pattern: /\bwithout\s+(?:testing\s+)?cointegration\b/, risk: "Picking pairs without testing cointegration captures spurious random-walk co-movement that diverges permanently out of sample.", fix: "Screen pairs with out-of-sample Engle-Granger/Johansen cointegration tests, OU half-life bounds, and causal dynamic hedge ratios.", ignoreNegation: true, requiresAnyRule: ["qt-stat-arb-pairs"] },
  { slug: "options-greeks-delta-gamma-vega", pattern: /\bnaked\s+short\s+(puts?|straddles?|strangles?|options?)\s+(on|at)\s+(max(imum)?|\d+x)\s+(margin|leverage)\b|\bdelta[- ]normal\s+gaussian\s+var\s+on\s+(an?\s+)?options?\b|\bsum(s|ming)?\s+raw\s+vega\s+across\s+(all\s+)?expiries\b/, risk: "Selling leveraged naked options or measuring options risk via Gaussian delta-normal VaR hides catastrophic short-gamma and vol-surface tail losses.", fix: "Cap tail risk with protective wings, enforce dollar gamma and weighted vega limits, and compute 2D spot-by-vol full-revaluation Expected Shortfall." },
  // Wave 2B domains anti-patterns
  { slug: "optical-label-typography-lock", pattern: /\bship(s|ping)?\s+raw\s+diffusion[- ]generated\s+(packaging|product|bottle)\s+(text|label|copy)\b|\bpast(e|es|ing)\s+a\s+flat\s+(2d\s+)?png\s+logo\s+onto\s+a\s+curved\s+bottle\b/, risk: "Raw diffusion text corrupts packaging copy and ingredient claims, while unwarped flat PNG pastes look like obvious digital stickers.", fix: "Composite official vector artwork onto the rendered container using SIFT+TPS or cylindrical warping with extracted scene shading and specular highlights." },
  { slug: "i2v-keyframe-first-last-bridging", pattern: /\bpure\s+text[- ]to[- ]video\s+(for|on)\s+(branded\s+)?hero\s+(product|packaging)\s+shots?\b|\bper[- ]frame\s+img2img\s+at\s+0\.[5-9]\d*\s+denoise\b/, risk: "Unanchored text-to-video warps hero SKU geometry and brand lighting, while high-denoise per-frame img2img causes severe strobing and texture boiling.", fix: "Anchor commercial AI video to approved hero stills (and matched end keyframes) using native spatiotemporal I2V models in 3-5 s segments." },
  { slug: "composition-safe-zones-aspect-crops", pattern: /\bplace(s|d|ing)?\s+(subtitles?|captions?|ctas?|benefit\s+callouts?)\s+in\s+the\s+(bottom\s+(1[0-9]|20)%|right\s+(margin|edge)\b)/, risk: "Placing captions, CTAs, or callouts inside the bottom 20% or right edge of 9:16 frames hides them behind TikTok/Reels UI buttons and description bars.", fix: "Keep hero subjects and burned-in captions inside verified 9:16 safe-zone overlays (top >= 250 px, bottom >= 420 px, right >= 150 px clear).", requiresAnyRule: ["aigen-social-safe-zones-audio"] },
  { slug: "cfg-guidance-scale-clipping", pattern: /\b(crank|push|set)(s|ing)?\s+(raw\s+)?cfg\s+(scale\s+)?(to|at)\s+(1[4-9]|20)\b|\bapply(ing)?\s+sdxl\s+cfg\s+7\.5\s+(defaults?\s+)?(to|on)\s+(a\s+)?(distilled\s+)?flux\b/, risk: "Pushing raw CFG to 14-20 or stacking external CFG 7.5 onto guidance-distilled flow models burns highlights and destroys skin and fabric texture.", fix: "Match CFG to checkpoint architecture (4.5-7.5 for SDXL; true CFG 1.0 with embedded guidance for distilled flow) and use CFG rescaling when needed." },
  { slug: "lora-rank-overbaking-concept-bleed", pattern: /\btrain(?:s|ing)?\s+(?:a\s+)?(?:(?:product|character|style)\s+)?lora\s+(?:for\s+\d{4,}\s+steps\s+)?until\s+(?:training\s+)?loss\s+bottoms\s+out\b|\bleav(?:e|es|ing)\s+the\s+(?:studio\s+)?(?:backdrop|background)\s+uncaptioned\b/, risk: "Training a diffusion LoRA to minimum loss overbakes brittle contrast, and uncaptioned backdrops cause severe concept bleed into new scenes.", fix: "Explicitly caption all variable backgrounds and lighting, keep rank right-sized (8-32), and pick the checkpoint via an out-of-distribution XY prompt grid." },
  { slug: "color-science-luts-aces-pipeline", pattern: /\bapply(ing)?\s+(a\s+)?(heavy\s+)?(camera\s+)?log[- ]to[- ]rec\.?709\s+lut\s+(directly\s+)?(on|onto)\s+(8[- ]bit\s+)?srgb\s+ai\b|\bsend(s|ing)?\s+the\s+full\s+(hero\s+)?(portrait|subject)\s+prompt\s+into\s+every\s+upscale\s+tile\b/, risk: "Slapping a Log camera LUT onto display-referred sRGB AI renders crushes shadows and shifts brand colors, while full subject prompts in upscale tiles hallucinate mini-faces.", fix: "Normalize neutral renders in 16-bit ACEScg/DWG working space before show LUTs, and use neutral tile prompts at 0.18-0.30 denoise for tiled upscaling." },
  { slug: "rights-likeness-commercial-clearance", pattern: /\b(paid\s+ad|commercial\s+campaign)\b[^.!?\n;]{0,60}\b(non[- ]commercial|cc[- ]by[- ]nc)\s+(checkpoint|lora|weights?)\b|\b(exiftool\s+-all=|strip(s|ping)?\s+all\s+c2pa\s+metadata)\b/, risk: "Using non-commercial weights in paid campaigns creates direct legal exposure, and stripping C2PA headers destroys cryptographic provenance.", fix: "Restrict commercial render workers to an allowlist of commercially licensed weights and preserve signed C2PA Content Credentials plus soft-binding watermarks." },
  { slug: "owl-rdf-triples-shacl-shapes", pattern: /rely(ing)?\s+(solely\s+)?on\s+owl\s+(open[- ]world\s+)?(mincardinality\s+)?(axioms?|reasoning|mincardinality)\s+for\s+(write[- ]time\s+)?validation|ingest(ing)?\s+unvalidated\s+rdf\s+triples\s+(straight\s+)?into\s+production/, risk: "OWL operates under the Open-World Assumption, so relying on OWL axioms for write-time validation or ingesting unvalidated triples lets missing required fields corrupt the graph silently.", fix: "Validate every ingestion batch and ontology PR against closed-world SHACL NodeShapes and block sh:Violation records before committing triples.", requiresAnyRule: ["ont-shacl-owa-validation","ont-graphrag-extraction-grounding"] },
  { slug: "canonical-uri-entity-resolution", pattern: /auto[- ]?merg(e|ing)\s+(knowledge\s+graph\s+)?entities\s+(purely\s+)?by\s+(raw\s+)?(display\s+)?name|embed(ding)?\s+mutable\s+(company|entity|display)\s+names?\s+in(side)?\s+canonical\s+uris?/, risk: "Name-only auto-merges collapse distinct real-world entities irreversibly, and mutable labels inside URIs break external and internal links whenever names change.", fix: "Mint opaque immutable canonical URIs, resolve records with blocking keys and calibrated precision thresholds, and retain reversible source-record links.", requiresAnyRule: ["ont-entity-uri-provenance"] },
  { slug: "bitemporal-knowledge-graphs", pattern: /overwrit(e|ing)\s+historical\s+(graph\s+)?(edges?|triples?|facts?)\s+in[- ]place|store\s+only\s+a\s+single\s+updated_at\s+timestamp\s+on\s+(time[- ]varying\s+)?(edges?|triples?|facts?)/, risk: "In-place edge overwrites or single updated_at columns destroy prior state and make historical decisions impossible to reproduce after retroactive corrections.", fix: "Track both valid-time (`[valid_from, valid_to)`) and append-only assertion-time (`asserted_at`, `superseded_at`) intervals and supersede corrections instead of overwriting.", requiresAnyRule: ["ont-bitemporal-reification"] },
  { slug: "graph-traversal-supernodes-hop-explosion", pattern: /unbounded\s+variable[- ]length\s+(cypher|gql|graph\s+)?path\s+quer(y|ies)|match\s+\([^)]{1,20}\)-\[\*\]-\([^)]{1,20}\)|model(ing)?\s+low[- ]cardinality\s+(status|enum)\s+values?\s+as\s+shared\s+graph\s+nodes?/, risk: "Unbounded variable-length traversals and low-cardinality status supernodes trigger exponential hop explosion, exhausting memory and spiking p99 latency.", fix: "Enforce explicit hop bounds (`*1..3`), directional edge-type filters, supernode degree ceilings, and keep low-cardinality enums as indexed node properties.", requiresAnyRule: ["ont-graph-traversal-scale"] },
  { slug: "kg-extraction-hallucination-guards", pattern: /writ(e|ing)\s+raw\s+llm[- ]extracted\s+triples\s+directly\s+into\s+(the\s+)?production\s+(knowledge\s+)?graph|let(ting)?\s+(the\s+)?llm\s+invent\s+free[- ]form\s+predicates?/, risk: "Writing unconstrained LLM triples directly to production fragments query predicates across dozens of ad-hoc synonyms and injects hallucinated edges.", fix: "Constrain extraction to an ontology predicate allowlist, resolve canonical URIs, verify verbatim source spans, and pass staging SHACL validation before promotion.", requiresAnyRule: ["ont-graphrag-extraction-grounding"] },
  { slug: "kinetic-ontology-action-writeback", pattern: /grant(ing)?\s+(llm\s+)?agents?\s+raw\s+(sql|cypher|database)\s+write\s+access\s+(directly\s+)?to\s+production\s+(object\s+)?tables?|bypass(ing)?\s+typed\s+action\s+contracts?\s+for\s+write[- ]?backs?/, risk: "Direct agent database writes bypass ontology preconditions, authorization policies, idempotency, and audit trails, risking bulk operational corruption.", fix: "Route every mutation through typed ontology Action contracts with server-side RBAC/ABAC, dry-run previews, idempotency keys, and an immutable audit ledger.", requiresAnyRule: ["ont-kinetic-action-writeback"] },
  { slug: "system-delays-bullwhip-phase-lag", pattern: /crank(ing)?\s+up\s+(control|autoscaler|order)\s+gain\s+on\s+(a\s+)?delayed\s+(feedback|metrics?|orders?)|ignor(e|ing)\s+(the\s+)?in[- ]flight\s+(supply\s+line|orders?|booting\s+pods?)\s+during\s+(reordering|scaling)|steer(ing)?\s+the\s+system\s+exclusively\s+(off|by)\s+lagging\s+(quarterly\s+)?(outcomes?|metrics?)/, risk: "Cranking gain on delayed signals, ignoring in-flight pipelines, or steering solely by lagging outcomes drives overshoot, bullwhip amplification, and chronic oscillation.", fix: "Measure information and material delays, account for in-flight supply lines, add hysteresis damping, and instrument causal leading flow indicators.", requiresAnyRule: ["ont-systems-loops-delays"] },
  { slug: "motion-accessibility-vestibular-safety", pattern: /full[- ]screen\s+(zoom|parallax|spin)\s+(animation|transition)/, risk: "Full-screen zooms and unguarded parallax trigger vestibular discomfort and fail WCAG 2.3.3.", fix: "Detect prefers-reduced-motion in CSS and JS and substitute spatial zooms/parallax with <= 150 ms opacity crossfades.", unlessSentenceAffirms: /\bprefers[- ]reduced[- ]motion\b[^.!?\n;]{0,80}\b(?:opacity|crossfade|fade|disable|substitute|0\s*px)\b|\breduced[- ]motion\s+(?:opacity\s+)?(?:crossfade|fade|fallback|substitute)\b/i },
  { slug: "motion-accessibility-vestibular-safety", pattern: /auto[- ]?play(s|ing)?\s+looping\s+(motion|hero\s+video|marquee)\s+on\s+load/, risk: "Endless auto-playing loops trigger vestibular discomfort and fail WCAG 2.2.2.", fix: "Add a visible Pause control to any auto-playing loop > 5 s and honor prefers-reduced-motion.", unlessSentenceAffirms: /\bpause\s+(?:button|control|toggle)\b/i },
  { slug: "motion-accessibility-vestibular-safety", pattern: /ignore(s|ing)?\s+prefers[- ]reduced[- ]motion/, risk: "Ignoring prefers-reduced-motion triggers vestibular discomfort and fails WCAG 2.3.3.", fix: "Detect prefers-reduced-motion in CSS and JS and substitute spatial zooms/parallax with <= 150 ms opacity crossfades." },
  { slug: "motion-design-tokens-scales", pattern: /transition\s*:\s*all\b|hardcode(s|d|ing)?\s+magic\s+(ms|duration|bezier)\s+values?|use(s|ing)?\s+linear\s+easing\s+for\s+(ui|modal|drawer|popover)\s+(transitions?|entrances?)/, risk: "Using transition: all, magic ms literals, or linear easing on UI panels causes layout jank, mechanical stops, and inconsistent rhythm.", fix: "Animate only transform and opacity via semantic motion tokens with asymmetric ease-out entrances and brisk ease-in exits." },
  { slug: "velocity-inheriting-spring-gestures", pattern: /fixed[- ]duration\s+css\s+easing\s+on\s+(swipe|drag|gesture)|block(s|ing)?\s+(pointer|touch)\s+input\s+until\s+(the\s+)?animation\s+(finishes|ends)|reset(s|ting)?\s+gesture\s+velocity\s+to\s+zero/, risk: "Discarding swipe velocity and blocking input during animation settle makes direct-manipulation sheets feel sluggish and broken.", fix: "Feed smoothed pointer release velocity into an interruptible near-critically damped spring solver with 0 ms input lockout." },
  { slug: "procedural-programmatic-motion", pattern: /use(s|ing)?\s+(date\.now|math\.random|requestanimationframe|settimeout)\s+inside\s+(remotion|frame\s+render|video\s+render)|wall[- ]clock\s+timers?\s+for\s+(remotion|video)\s+(rendering|export)/, risk: "Wall-clock timers and unseeded randomness break parallel headless chunk rendering, causing severe flicker and frozen frames.", fix: "Compute every visual property purely from frame, fps, and a deterministic seeded PRNG with delayRender() font/asset gates." },
  { slug: "micro-typography-kerning-measure", pattern: /full[- ]width\s+(120|130|140|160)\+?\s*ch\s+(paragraphs?|body\s+copy)|positive\s+letter[- ]spacing\s+on\s+(lowercase|body)\s+(copy|text)|justif(y|ied)\s+narrow\s+columns?\s+creating\s+rivers/, risk: "Over-wide 120+ ch paragraphs, tracked-out lowercase prose, and unhyphenated justified narrow columns hurt reading speed and eye tracking.", fix: "Constrain body measure to 45-75 ch at 1.4-1.6 leading, keep lowercase body tracking at 0 em, and left-align narrow columns." },
  { slug: "vector-vs-raster-bleed-trim", pattern: /export(s|ing)?\s+(72\s*dpi|rgb\s+png|screen[- ]res)\s+(artwork|assets?|files?)\s+for\s+(offset\s+)?print|place(s|ing)?\s+(type|logos?|body\s+text)\s+flush\s+(against|to)\s+the\s+trim\s+edge/, risk: "72 DPI RGB screen exports pixelate printed type and flush-to-trim layouts suffer clipped text and white cut slivers.", fix: "Deliver PDF/X-4 with vector logos/type, >= 300 effective DPI CMYK photos, 3 mm bleed, and >= 5 mm inner safety margins." },
  { slug: "brand-identity-clearspace-lockups", pattern: /stretch(es|ing)?\s+(the\s+)?logo\s+non[- ]proportionally|crowd(s|ing)?\s+(the\s+)?(brand\s+)?(mark|logo)\s+inside\s+zero\s+clearspace|mix(es|ing)?\s+arbitrary\s+stroke\s+weights?\s+across\s+icons/, risk: "Distorted logos, cramped zero-clearspace lockups, and mismatched icon stroke weights break brand recognition and visual craft.", fix: "Lock logo aspect ratio, enforce proportional x-height clearspace and minimum sizes, and draw icons on a 24 px keyline grid with uniform strokes." },
  { slug: "zero-baseline-truncated-axis", pattern: /\btruncat(e|ed|ing)\s+(the\s+)?(bar|column|waterfall)\s+(chart\s+)?(y[- ]?axis|baseline)|\bstart(s|ing)?\s+(the\s+)?(bar|column)\s+chart\s+(y[- ]?axis\s+)?at\s+[1-9]\d*%?\b|\bbars?\s+on\s+a\s+log(arithmic)?\s+(y[- ]?)?(scale|axis)\b/, risk: "Truncating bar baselines or drawing bars on a log scale destroys length proportionality and wildly exaggerates small percentage differences.", fix: "Anchor all bar, column, and waterfall charts strictly at zero on a linear axis, or switch to a clearly labeled dot/line chart for narrow ranges." },
  { slug: "dual-axis-distortion-indexed-scale", pattern: /\bindependent\s+(left\s+and\s+right\s+)?(dual|secondary)\s+y[- ]?ax(is|es)\b|\b(dual|two)\s+y[- ]?ax(is|es)\s+(chart|plot)\s+(for|with|comparing)\s+(different|unrelated)\s+units\b|\balign(s|ed|ing)?\s+(the\s+)?secondary\s+y[- ]?axis\s+(floor|range|bounds)\b/, risk: "Independent dual y-axes let scale bounds fabricate fake intersections and misleading visual correlations across incompatible units.", fix: "Split into vertically stacked single-axis panels sharing an x-axis, rebase both series to Base 100, or plot a scatterplot." },
  { slug: "lie-factor-area-distortion", pattern: /\b(scale|map)(s|ping)?\s+(circle|bubble)\s+radius\s+(directly|linearly)\b|\b3d\s+(bar|pie|column|beveled)\s+chart(s)?\b/, risk: "Linear radius scaling squares visual area (Lie Factor >= 3), and 3D chart extrusions distort foreground lengths and slice sizes.", fix: "Set circle radius proportional to sqrt(value) and render flat 2D marks with Lie Factor between 0.95 and 1.05." },
  { slug: "data-color-palettes-viridis", pattern: /\b(rainbow|jet)\s+(color\s*map|palette|scale)\b|\bred[- ]and[- ]green[- ]only\s+(chart|heatmap|line|encoding)\b|\b1[2-9]\s+unique\s+categorical\s+(colors|hues)\b/, risk: "Rainbow/jet colormaps create fake contour cliffs, red-green-only palettes fail colorblind readers, and 12+ categorical hues are indistinguishable.", fix: "Use Viridis or Cividis for sequential data, zero-centered diverging ramps, and <= 6-8 Okabe-Ito categorical hues." },
  { slug: "uncertainty-error-visualization", pattern: /\bdynamite\s+plot(s)?\b|\bunlabeled\s+(error\s+bars?|whiskers?)\b|\bsolid\s+mean\s+bars?\s+with\s+(\+\/-\s*1\s*)?se\s+(error\s+bars?|whiskers?)\b/, risk: "Dynamite mean bars and unlabeled SE whiskers conceal bimodality, bias perceived probability inside bars, and fool readers on statistical significance.", fix: "Replace dynamite plots with raincloud/beeswarm plots or graded multi-level (50%/80%/95%) bands on point/line geometry with explicit interval labels." },
  { slug: "choropleth-area-bias-cartograms", pattern: /\braw[- ]count\s+choropleth\b|\bshade(s|d|ing)?\s+(us\s+)?(states?|counties|polygons?)\s+by\s+raw\s+(total\s+)?(counts?|orders?|users?|sales)\b|\bmercator\s+(projection\s+)?thematic\s+choropleth\b/, risk: "Raw-count choropleths just replicate population density, and Mercator or raw geographic area lets huge sparse territories eclipse dense small ones.", fix: "Normalize choropleth fills to per-capita/per-100k rates and use equal-area projections, hex tile-grid maps, or sorted bars." },
  { slug: "small-multiples-vs-spaghetti", pattern: /\b(10|12|15|20)\s+(bright\s+|colored\s+)?(lines?|series)\s+on\s+(one|a\s+single)\s+(overlapping\s+)?(line\s+)?chart\b|\b(radial\s+)?speedometer\s+gauges?\b|\b1[0-9][- ]slice\s+(pie|donut)\s+chart\b/, risk: "Tangled spaghetti lines, circular speedometer gauges, and 12-slice pie charts destroy comparative accuracy and waste executive viewport.", fix: "Use sorted small multiples with locked axes for > 5 series, bullet graphs + sparklines for KPIs, and sorted horizontal bars for part-to-whole." },
  { slug: "fixed-timestep-frame-interpolation", pattern: /\b(steps?|stepping|updat(e|es|ing)|integrat(e|es|ing))\s+(physics|velocity|gravity|movement|simulation)\s+(directly\s+)?(with|using|by)\s+(raw\s+|variable\s+){0,2}(frame\s+)?(deltatime|delta\s+time|frame\s+dt)\b|\bunclamped\s+accumulator\s+(while\s+)?loop\b/, risk: "Multiplying physics by raw variable frame deltaTime makes gameplay frame-rate dependent, and an unclamped accumulator triggers a Spiral of Death after any OS hitch.", fix: "Run physics in a fixed-timestep accumulator (e.g., 1/60 s), clamp incoming frame delta at 100–250 ms, and interpolate previous and current states for rendering." },
  { slug: "object-pooling-arena-allocators", pattern: /\b(allocat|spawn|creat|instantiat)(e|es|ing)\s+new\s+(?:(?:heap|temporary|projectile|particle|bullet|entity|enemy|vector)\s+){0,2}(objects?|particles?|projectiles?|bullets?|vectors?|arrays?)\s+(every|each|per)\s+frame\b/, risk: "Allocating fresh heap objects every frame inside the hot update or render loop causes memory fragmentation and stop-the-world GC frame hitches.", fix: "Preallocate fixed-capacity object pools with explicit reset rules for high-churn entities and reset a linear frame arena in O(1) each frame." },
  { slug: "draw-call-batching-gpu-instancing", pattern: /\b(issu|emit|submitt)(e|es|ing)\s+(one|a)\s+(separate\s+|individual\s+)?draw\s+call\s+per\s+(mesh|object|tree|sprite|prop|instance|blade)\b/, risk: "Submitting an individual draw call and material bind per scene prop saturates the CPU graphics driver thread long before the GPU runs out of shading capacity.", fix: "Group static geometry by material, pack textures into texture arrays or atlases, and submit repeated props via GPU hardware instancing (DrawIndexedInstanced)." },
  { slug: "shader-compilation-stutter-pso-warmup", pattern: /\bcompil(e|es|ing)\s+(?:(vulkan|dx12|directx\s*12|metal|webgpu|new)\s+)?(shaders?|psos?|pipeline\s+state\s+objects?)\s+(lazily|just[- ]in[- ]time|jit|synchronously)\s+(on\s+first\s+draw|during\s+gameplay|mid[- ]frame)\b/, risk: "Synchronous just-in-time PSO or shader compilation on first draw freezes gameplay for 50–300 ms during traversal and combat.", fix: "Prune shader variant permutations, ship a recorded PSO precache manifest, warm up pipelines asynchronously at load time, and persist the driver binary cache." },
  { slug: "texture-compression-bcn-astc-mipmap", pattern: /\bupload(s|ing)?\s+(?:(?:raw|uncompressed)\s+){0,2}(png|jpeg|jpg|rgba8)\s+(bitmaps?|textures?|images?)\s+(directly\s+)?(to|into)\s+(vram|gpu\s+memory|webgl|webgpu)\b/, risk: "Decoded PNG/JPEG RGBA8 bitmaps consume 4x–8x more VRAM and texture bandwidth than hardware block-compressed formats, risking OOM crashes and paging hitches.", fix: "Transcode or author runtime textures in GPU-native BCn/ASTC or KTX2 Basis Universal formats with pre-generated mipmap chains." },
  { slug: "server-authority-anticheat-boundaries", pattern: /\btrust(s|ing)?\s+client[- ]reported\s+(damage|position|health|hp|hits?|currency|inventory|cooldowns?)\b|\bclient\s+sends?\s+(authoritative\s+)?(damage|hit\s+verdict|new\s+position)\s+(directly\s+)?to\s+(the\s+)?server\b/, risk: "Accepting client-reported damage, positions, or currency lets modified clients forge instant kills, teleports, and economy exploits trivially.", fix: "Accept only declarative player intent inputs from clients and compute movement bounds, hit validation, damage, and economy updates exclusively on the authoritative server." },
  { slug: "webgl-webgpu-browser-context-loss", pattern: /\bassum(e|es|ing)\s+(the\s+)?(webgl|webgl2|webgpu)\s+(context|device)\s+(is\s+)?(permanent|immortal)\b|\bskip(s|ping)?\s+dispos(ing|al)\s+(of\s+)?(gpu|webgl|webgpu)\s+(buffers?|textures?|resources?)\s+on\s+unmount\b/, risk: "Assuming browser GPU contexts stay permanent leaves black canvases after sleep or tab pressure, and skipping explicit GPU resource disposal leaks VRAM across route navigations.", fix: "Handle webglcontextlost/restored or WebGPU device.lost via an asset manifest, cap devicePixelRatio at 2, and explicitly dispose all GPU resources on unmount." },
  { slug: "webgl-webgpu-browser-context-loss", pattern: /(?<!\b(?:never|not|don['’]?t|cannot|can['’]?t|won['’]?t|avoid)\s+)\bassum(?:e|es|ing)\s+(?:the\s+)?(?:webgl|webgl2|webgpu)\s+(?:context|device)\s+(?:is\s+)?never\s+lost\b/, risk: "Assuming browser GPU contexts are never lost leaves black canvases after sleep or tab eviction.", fix: "Handle webglcontextlost/restored or WebGPU device.lost via an asset manifest and restore buffers/textures cleanly.", ignoreNegation: true },
];
