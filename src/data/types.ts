/**
 * BuilderLexicon v2 data contracts (spec §2, §3, §6). The Zod mirror in ./schema.ts validates
 * every term and demo config at test and build time; a compile-time check there keeps the
 * two definitions identical.
 */

// ───────────────────────────── Domains & voices ─────────────────────────────

export type DomainSlug =
  | 'data-engineering'
  | 'data-modeling-architecture'
  | 'analytics-engineering'
  | 'data-governance-contracts-quality'
  | 'statistics-experimentation-causal'
  | 'forecasting-time-series'
  | 'machine-learning-deep-learning'
  | 'ai-engineering-llms'
  | 'agentic-systems-evals'
  | 'product-behavior-analytics'
  | 'customer-segmentation-churn-clv'
  | 'ecommerce-retail-marketing-analytics'
  | 'product-management'
  | 'frontend-ui-engineering'
  | 'backend-apis-architecture'
  | 'systems-design-infra'
  | 'security-appsec'
  | 'ui-ux-design'
  | 'financial-analysis-investing'
  | 'algorithmic-quant-trading'
  | 'ai-image-video-generation'
  | 'ontology-knowledge-graphs'
  | 'motion-visual-design'
  | 'data-visualization'
  | 'game-dev-graphics';

/** Back-compat alias used throughout the app. */
export type DomainId = DomainSlug;

export type VoiceId =
  | 'joe-reis'
  | 'andrew-ng'
  | 'andrej-karpathy'
  | 'kimball-inmon-linstedt'
  | 'martin-kleppmann'
  | 'tristan-handy-dbt'
  | 'chad-sanderson'
  | 'kohavi-pearl'
  | 'rob-hyndman'
  | 'huyen-husain-yan-liu'
  | 'harness-engineering'
  | 'context-security-practitioners'
  | 'peter-fader'
  | 'brian-balfour-reforge'
  | 'sharp-binet'
  | 'rachitsky-saarinen'
  | 'torres-singer'
  | 'abramov-comeau'
  | 'kowalski-freiberg'
  | 'addy-osmani'
  | 'leach-brooker'
  | 'ousterhout-fowler'
  | 'hightower-google-sre'
  | 'charity-majors'
  | 'owasp-security-engineering'
  | 'norman-wroblewski-design'
  | 'damodaran-buffett'
  | 'bogle-fama-portfolio'
  | 'lopez-de-prado-thorp'
  | 'ai-creative-direction'
  | 'meadows-ontology-systems'
  | 'thomas-johnston-motion'
  | 'tufte-munzner-viz'
  | 'carmack-nystrom-gamedev';

export interface Voice {
  id: VoiceId;
  /** Short filter label, e.g. "Joe Reis". */
  label: string;
  /** Canonical practitioner(s) as listed in the registry. */
  practitioners: string;
  /** Original one-line summary of the conceptual tradition (never a quote). */
  tradition: string;
  /** Domain group the voice sits under in the Voice filter (v3 spec §1.3). */
  primaryDomain: DomainSlug;
  /** Short plain-English descriptor shown under the name in the Voice filter (v3 spec §1.3, verbatim). */
  descriptor: string;
}

/** Top-level discipline that groups related domains in browse UI, the hero and /SKILL.md. */
export type DisciplineId = 'ai-agents' | 'software-security' | 'product-design' | 'data-analytics' | 'finance-quant';

export interface Discipline {
  id: DisciplineId;
  label: string;
  /** Compact label for pill-strip group headings. */
  shortLabel: string;
  description: string;
  /** Spotlight disciplines lead the hero and browse order; the rest follow, fully searchable. */
  spotlight: boolean;
}

/**
 * Output shape a grounded rewrite takes (ground-and-rewrite prompt, /api/ground.json). Each domain
 * declares its own mode, so a new discipline's domains opt into a new shape without touching detection.
 */
export type SynthesisMode = 'technical-spec' | 'analysis-brief' | 'product-brief' | 'financial-memo' | 'creative-brief';

export interface Domain {
  id: DomainSlug;
  /** URL-safe slug (identical to id; kept separate for API stability). */
  slug: DomainSlug;
  name: string;
  shortName: string;
  description: string;
  /** WCAG AA accent on #FFFFFF and #F7F5F0. */
  accent: string;
  /** Light tint background for badges and wells. */
  tint: string;
  /** Accent tuned for dark surfaces (AA on the dark card). */
  accentDark: string;
  /** Canonical voices anchoring this domain (spec §6 headers). */
  canonicalVoices: VoiceId[];
  /** Top-level discipline this domain browses under. */
  discipline: DisciplineId;
  /** Core domains shown as hero pills; specialist domains sit behind the hero's "All domains" expander. */
  spotlight: boolean;
  /** Rewrite shape used when this domain leads a grounded request. */
  synthesisMode: SynthesisMode;
}

export interface VoiceLineage {
  /** Short canonical tag shown on the term detail header, e.g. "Joe Reis · Data Lifecycle" */
  primaryVoice: string;
  /** Optional secondary voice when a concept bridges two traditions */
  secondaryVoice?: string;
  /** Normalized voice ID from the Canonical Voice Registry for filtering/grouping */
  voiceId: VoiceId;
  /** 1-sentence conceptual tradition note (original synthesis, never a quote) */
  traditionNote: string;
}

// ───────────────────────────── Demo archetypes (spec §3) ─────────────────────────────

export type DemoArchetypeId =
  | 'sql-table-diff'
  | 'dag-pipeline-flow'
  | 'curve-slider-sim'
  | 'ab-stat-calculator'
  | 'matrix-grid-explorer'
  | 'token-context-meter'
  | 'agent-loop-tracer'
  | 'schema-contract-validator'
  | 'distribution-drift-lab'
  | 'funnel-flow-sankey'
  | 'tree-hierarchy-split'
  | 'architecture-tradeoff-dial'
  | 'eval-rubric-grader'
  | 'vector-retrieval-lab';

export interface DemoBase {
  archetype: DemoArchetypeId;
  /** Short 1-line caption shown below the instrument well ("What you're seeing:") */
  caption: string;
}

export interface SliderSpec {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit?: string;
}

export interface ToggleSpec {
  id: string;
  label: string;
  defaultChecked: boolean;
}

export type Cell = string | number;

export interface DataTable {
  name: string;
  columns: string[];
  rows: Cell[][];
}

export interface SqlTableDiffConfig extends DemoBase {
  archetype: 'sql-table-diff';
  leftTable: DataTable;
  rightTable?: DataTable;
  modes: Array<{
    id: string;
    label: string;
    sqlSnippet: string;
    outputColumns: string[];
    outputRows: Cell[][];
    status: 'ok' | 'warn' | 'error';
    metricReadout: { label: string; value: string; delta?: string };
    highlightRows?: number[];
  }>;
}

export type DagNodeState = 'healthy' | 'degraded' | 'failed' | 'replaying' | 'skipped';

export interface DagPipelineFlowConfig extends DemoBase {
  archetype: 'dag-pipeline-flow';
  nodes: Array<{ id: string; label: string; layer: string; defaultLatencyMs?: number }>;
  edges: Array<{ from: string; to: string }>;
  scenarios: Array<{
    id: string;
    label: string;
    nodeStates: Record<string, DagNodeState>;
    summaryMetric: { label: string; value: string };
    explanation: string;
  }>;
}

export type CurveFormulaId =
  | 'exponential-decay'
  | 'adstock-hill'
  | 'roc-pr-threshold'
  | 'calibration-reliability'
  | 'bias-variance-u'
  | 'forecast-fan-interval'
  | 'power-law-retention'
  | 'scaling-law'
  | 'sigmoid-response'
  | 'learning-curve'
  | 'lateness-cdf'
  | 'queue-saturation'
  | 'seasonal-anomaly-band'
  | 'retention-tiering'
  | 'msprt-boundary'
  | 'novelty-decay'
  | 'bandit-regret'
  | 'did-parallel-trends'
  | 'rdd-bandwidth'
  | 'synthetic-control-fit'
  | 'regression-to-mean'
  | 'stl-decomposition'
  | 'ar-unit-root'
  | 'baseline-forecasts'
  | 'ses-holt'
  | 'arima-forecast'
  | 'conformal-coverage'
  | 'pinball-quantile'
  | 'promo-regressor'
  | 'fourier-harmonics'
  | 'tracking-signal'
  | 'level-shift-window'
  | 'cusum-detector'
  | 'censored-sales'
  | 'double-descent';

export interface CurveSliderSimConfig extends DemoBase {
  archetype: 'curve-slider-sim';
  xLabel: string;
  yLabel: string;
  xRange: [number, number];
  yRange: [number, number];
  formulaId: CurveFormulaId;
  sliders: SliderSpec[];
  presets?: Array<{ label: string; values: Record<string, number> }>;
  readouts: Array<{ id: string; label: string; unit?: string }>;
}

export type StatCalculatorId =
  | 'sample-size-power'
  | 'srm-chi-square'
  | 'peeking-false-positive'
  | 'cuped-variance'
  | 'simpsons-paradox'
  | 'confounder-adjustment'
  | 'multiple-testing-fwer'
  | 'bayesian-beta-update'
  | 'non-inferiority'
  | 'false-positive-risk'
  | 'delta-method-ratio'
  | 'do-intervention'
  | 'cate-heterogeneity'
  | 'forecast-accuracy-metrics';

export interface AbStatCalculatorConfig extends DemoBase {
  archetype: 'ab-stat-calculator';
  calculatorId: StatCalculatorId;
  sliders: SliderSpec[];
  toggles?: ToggleSpec[];
  verdictLabels: { pass: string; fail: string };
}

export interface MatrixCell {
  value: number;
  display: string;
  detail: string;
  state?: 'active' | 'pruned' | 'warn';
}

export interface MatrixGridExplorerConfig extends DemoBase {
  archetype: 'matrix-grid-explorer';
  rowLabels: string[];
  colLabels: string[];
  colorScale: 'sequential' | 'diverging' | 'status';
  slider?: SliderSpec;
  modes: Array<{
    id: string;
    label: string;
    cells: MatrixCell[][];
    summaryReadout: { label: string; value: string };
  }>;
}

export type ContextSegmentKind = 'system' | 'retrieval' | 'history' | 'output' | 'noise';

export interface TokenContextMeterConfig extends DemoBase {
  archetype: 'token-context-meter';
  maxTokens: number;
  presets: Array<{
    id: string;
    label: string;
    segments: Array<{ label: string; tokens: number; kind: ContextSegmentKind }>;
    recallScorePct: number;
    note: string;
  }>;
  sliders?: SliderSpec[];
}

export type AgentActor = 'planner' | 'tool' | 'critic' | 'guardrail' | 'router' | 'memory' | 'hook' | 'subagent';

export interface AgentLoopTracerConfig extends DemoBase {
  archetype: 'agent-loop-tracer';
  budgetMaxSteps: number;
  scenarios: Array<{
    id: string;
    label: string;
    steps: Array<{
      step: number;
      actor: AgentActor;
      action: string;
      status: 'ok' | 'retry' | 'blocked' | 'halted';
      tokens: number;
      latencyMs: number;
    }>;
    outcome: { passed: boolean; summary: string };
  }>;
}

export interface SchemaContractValidatorConfig extends DemoBase {
  archetype: 'schema-contract-validator';
  baselineSchema: Array<{ field: string; type: string; required: boolean; constraint?: string }>;
  mutations: Array<{
    id: string;
    label: string;
    diffSummary: string;
    severity: 'compatible' | 'warning' | 'breaking';
    failingChecks: string[];
    downstreamImpact: string;
  }>;
}

/** Drift statistic computed live; narrowed from the spec's free-text label so it is always computable. */
export type DriftStatLabel = 'PSI' | 'KS' | 'Mean Shift %' | 'CRPS';

export interface DistributionDriftLabConfig extends DemoBase {
  archetype: 'distribution-drift-lab';
  metricLabel: string;
  baselineBins: number[];
  binLabels: string[];
  sliders: SliderSpec[];
  toggles?: ToggleSpec[];
  statLabel: DriftStatLabel;
  alertThreshold: number;
}

export interface FunnelFlowSankeyConfig extends DemoBase {
  archetype: 'funnel-flow-sankey';
  modes: Array<{
    id: string;
    label: string;
    steps: Array<{ label: string; count: number; pctOfStart: number; dropoffNote?: string }>;
    headlineMetric: { label: string; value: string };
  }>;
  slider?: SliderSpec;
}

export interface TreeNode {
  label: string;
  value: string;
  badge?: string;
  children?: TreeNode[];
}

export interface TreeHierarchySplitConfig extends DemoBase {
  archetype: 'tree-hierarchy-split';
  modes: Array<{
    id: string;
    label: string;
    root: {
      label: string;
      value: string;
      children?: Array<{ label: string; value: string; badge?: string; children?: Array<{ label: string; value: string }> }>;
    };
    reconciliationNote: string;
    /** Set 'none' for non-additive trees (overlapping flags, multiplicative inputs, nested spans). */
    rollup?: 'sum' | 'none';
  }>;
}

export interface ArchitectureTradeoffDialConfig extends DemoBase {
  archetype: 'architecture-tradeoff-dial';
  /** 3-5 axes, scored 0-100 */
  axes: string[];
  options: Array<{
    id: string;
    label: string;
    scores: number[];
    bestFor: string;
    avoidWhen: string;
  }>;
  presets: Array<{ id: string; label: string; recommendedOptionId: string; rationale: string }>;
}

export interface EvalRubricGraderConfig extends DemoBase {
  archetype: 'eval-rubric-grader';
  cases: Array<{
    id: string;
    prompt: string;
    outputExcerpt: string;
    rubricChecks: Array<{ criterion: string; humanPass: boolean; judgePass: boolean; failureMode?: string }>;
  }>;
  strictModeToggleLabel: string;
}

export interface VectorRetrievalLabConfig extends DemoBase {
  archetype: 'vector-retrieval-lab';
  queries: Array<{
    id: string;
    queryText: string;
    candidates: Array<{
      id: string;
      snippet: string;
      bm25Score: number;
      denseScore: number;
      rerankScore: number;
      relevant: boolean;
    }>;
  }>;
  /** 0 = BM25 only, 1 = dense only */
  defaultAlpha: number;
  defaultTopK: number;
}

export type DemoConfig =
  | SqlTableDiffConfig
  | DagPipelineFlowConfig
  | CurveSliderSimConfig
  | AbStatCalculatorConfig
  | MatrixGridExplorerConfig
  | TokenContextMeterConfig
  | AgentLoopTracerConfig
  | SchemaContractValidatorConfig
  | DistributionDriftLabConfig
  | FunnelFlowSankeyConfig
  | TreeHierarchySplitConfig
  | ArchitectureTradeoffDialConfig
  | EvalRubricGraderConfig
  | VectorRetrievalLabConfig;

export type DemoConfigFor<A extends DemoArchetypeId> = Extract<DemoConfig, { archetype: A }>;

// ───────────────────────────── Terms (spec §6 authoring contract) ─────────────────────────────

export interface LexiconTerm {
  /** Unique kebab-case slug matching the Master Catalog */
  slug: string;
  /** Canonical display name */
  term: string;
  /** Aliases, abbreviations, or symptom search terms */
  aka: string[];
  domain: DomainSlug;
  /** <= 140 chars plain-English 1-liner for cards & search results */
  short: string;
  /** 2-4 sentences, original practitioner synthesis */
  definition: string;
  voiceLineage: VoiceLineage;
  demoConfig: DemoConfig;
  /** 2-4 concrete practitioner ranges/rules of thumb */
  typicalValues: string[];
  /** 3-5 actionable implementation steps */
  implementationNotes: string[];
  /** 3-5 concrete failure modes AI agents commonly produce */
  antiPatterns: string[];
  /** Vague user phrases that should route to this term in reframe_request */
  triggerPhrases: string[];
  /** 2-4 slugs that should co-occur (used by sharpen_spec) */
  companionTerms: string[];
  /** 3-5 related slugs for cross-linking */
  relatedTerms: string[];
  /** Compact prompt standard "do X" (Prompt Builder, reframe scaffold, ?format=text). Derived when absent. */
  promptRule?: string;
  /** Compact "Avoid: Y" clause. Derived when absent. */
  promptAvoid?: string;
}

/**
 * A term as pages and APIs publish it. The practitioner tags stay internal: they fit a topic, not each
 * term, so only the origin note goes out.
 */
export type TermRecord = Omit<LexiconTerm, 'voiceLineage'> & { originNote: string };

/** Back-compat alias. */
export type Term = LexiconTerm;
