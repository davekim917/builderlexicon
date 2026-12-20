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
    when: [/\bforecast\w*/, /\bpredict\w* (next|future|demand|sales|revenue)/, /\btime[- ]series\b/, /\bnext (quarter|month|week|year)'?s?\b/, /\bprojection/],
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
];
