/**
 * Zod mirror of src/data/types.ts plus the cross-field rules TypeScript cannot express:
 * per-archetype id registries (curve formulas, stat calculators, drift transforms), shape
 * consistency (matrix dimensions, DAG edges, axis scores) and the §6 authoring contract.
 *
 * Used by tests and scripts/build-index.ts only — never bundled into the Worker or client.
 */
import { z } from 'zod';
import { CURVE_FORMULAS } from '../components/demos/engines/curves';
import { STAT_CALCULATORS } from '../components/demos/engines/calculators';
import { DRIFT_SLIDERS, DRIFT_STATS, DRIFT_TOGGLES } from '../components/demos/engines/drift';
import { CONTEXT_SLIDERS } from '../components/demos/engines/context';
import type { DemoConfig, LexiconTerm, VoiceLineage } from './types';

const nonEmpty = z.string().trim().min(1);
const id = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/, 'ids are alphanumeric with - or _');
const cell = z.union([z.string(), z.number()]);

export const DomainSlugSchema = z.enum([
  'data-engineering',
  'data-modeling-architecture',
  'analytics-engineering',
  'data-governance-contracts-quality',
  'statistics-experimentation-causal',
  'forecasting-time-series',
  'machine-learning-deep-learning',
  'ai-engineering-llms',
  'agentic-systems-evals',
  'product-behavior-analytics',
  'customer-segmentation-churn-clv',
  'ecommerce-retail-marketing-analytics',
  'product-management',
  'frontend-ui-engineering',
  'backend-apis-architecture',
  'systems-design-infra',
  'security-appsec',
  'ui-ux-design',
  'financial-analysis-investing',
  'algorithmic-quant-trading',
  'ai-image-video-generation',
  'ontology-knowledge-graphs',
  'motion-visual-design',
  'data-visualization',
  'game-dev-graphics',
]);

export const VoiceIdSchema = z.enum([
  'joe-reis',
  'andrew-ng',
  'andrej-karpathy',
  'kimball-inmon-linstedt',
  'martin-kleppmann',
  'tristan-handy-dbt',
  'chad-sanderson',
  'kohavi-pearl',
  'rob-hyndman',
  'huyen-husain-yan-liu',
  'harness-engineering',
  'context-security-practitioners',
  'peter-fader',
  'brian-balfour-reforge',
  'sharp-binet',
  'rachitsky-saarinen',
  'torres-singer',
  'abramov-comeau',
  'kowalski-freiberg',
  'addy-osmani',
  'leach-brooker',
  'ousterhout-fowler',
  'hightower-google-sre',
  'charity-majors',
  'owasp-security-engineering',
  'norman-wroblewski-design',
  'damodaran-buffett',
  'bogle-fama-portfolio',
  'lopez-de-prado-thorp',
  'ai-creative-direction',
  'meadows-ontology-systems',
  'thomas-johnston-motion',
  'tufte-munzner-viz',
  'carmack-nystrom-gamedev',
]);

/** Quotation marks attributed to an author are forbidden by the authoring rule (§2). */
const NO_QUOTES = /["“”]/;

export const VoiceLineageSchema = z.strictObject({
  primaryVoice: nonEmpty.max(80),
  secondaryVoice: nonEmpty.max(80).optional(),
  voiceId: VoiceIdSchema,
  traditionNote: nonEmpty
    .max(260)
    .refine((s) => !NO_QUOTES.test(s), 'traditionNote must not contain quotation marks (original synthesis only)')
    .refine((s) => sentences(s) === 1, 'traditionNote must be exactly one sentence'),
});

// ───────────────────────────── Demo configs ─────────────────────────────

const SliderSchema = z
  .strictObject({ id, label: nonEmpty, min: z.number(), max: z.number(), step: z.number().positive(), defaultValue: z.number(), unit: z.string().optional() })
  .superRefine((s, ctx) => {
    if (!(s.min < s.max)) ctx.addIssue({ code: 'custom', message: `slider ${s.id}: min must be < max` });
    if (s.defaultValue < s.min || s.defaultValue > s.max) ctx.addIssue({ code: 'custom', message: `slider ${s.id}: defaultValue outside [min, max]` });
    const steps = (s.defaultValue - s.min) / s.step;
    if (Math.abs(steps - Math.round(steps)) > 1e-6) ctx.addIssue({ code: 'custom', message: `slider ${s.id}: defaultValue is not on the step grid` });
  });
const ToggleSchema = z.strictObject({ id, label: nonEmpty, defaultChecked: z.boolean() });
const TableSchema = z.strictObject({ name: nonEmpty, columns: z.array(nonEmpty).min(1), rows: z.array(z.array(cell)).min(1) });
const caption = nonEmpty.max(240);

function unique(ctx: z.RefinementCtx, ids: string[], what: string) {
  const seen = new Set<string>();
  for (const i of ids) {
    if (seen.has(i)) ctx.addIssue({ code: 'custom', message: `duplicate ${what} id "${i}"` });
    seen.add(i);
  }
}
function widths(ctx: z.RefinementCtx, rows: unknown[][], n: number, where: string) {
  rows.forEach((r, i) => {
    if (r.length !== n) ctx.addIssue({ code: 'custom', message: `${where} row ${i} has ${r.length} cells, expected ${n}` });
  });
}

const SqlTableDiffSchema = z
  .strictObject({
    archetype: z.literal('sql-table-diff'),
    caption,
    leftTable: TableSchema,
    rightTable: TableSchema.optional(),
    modes: z
      .array(
        z.strictObject({
          id,
          label: nonEmpty,
          sqlSnippet: nonEmpty,
          outputColumns: z.array(nonEmpty).min(1),
          outputRows: z.array(z.array(cell)),
          status: z.enum(['ok', 'warn', 'error']),
          metricReadout: z.strictObject({ label: nonEmpty, value: nonEmpty, delta: z.string().optional() }),
          highlightRows: z.array(z.number().int().nonnegative()).optional(),
        }),
      )
      .min(2),
  })
  .superRefine((c, ctx) => {
    unique(ctx, c.modes.map((m) => m.id), 'mode');
    widths(ctx, c.leftTable.rows, c.leftTable.columns.length, c.leftTable.name);
    if (c.rightTable) widths(ctx, c.rightTable.rows, c.rightTable.columns.length, c.rightTable.name);
    for (const m of c.modes) {
      widths(ctx, m.outputRows, m.outputColumns.length, `mode ${m.id}`);
      for (const h of m.highlightRows ?? []) if (h >= m.outputRows.length) ctx.addIssue({ code: 'custom', message: `mode ${m.id}: highlightRows ${h} out of range` });
    }
  });

const DAG_STATES = ['healthy', 'degraded', 'failed', 'replaying', 'skipped'] as const;
const DagPipelineFlowSchema = z
  .strictObject({
    archetype: z.literal('dag-pipeline-flow'),
    caption,
    nodes: z.array(z.strictObject({ id, label: nonEmpty, layer: nonEmpty, defaultLatencyMs: z.number().nonnegative().optional() })).min(2),
    edges: z.array(z.strictObject({ from: id, to: id })).min(1),
    scenarios: z
      .array(
        z.strictObject({
          id,
          label: nonEmpty,
          nodeStates: z.record(z.string(), z.enum(DAG_STATES)),
          summaryMetric: z.strictObject({ label: nonEmpty, value: nonEmpty }),
          explanation: nonEmpty,
        }),
      )
      .min(2),
  })
  .superRefine((c, ctx) => {
    const ids = c.nodes.map((n) => n.id);
    unique(ctx, ids, 'node');
    unique(ctx, c.scenarios.map((s) => s.id), 'scenario');
    for (const e of c.edges) if (!ids.includes(e.from) || !ids.includes(e.to)) ctx.addIssue({ code: 'custom', message: `edge ${e.from}→${e.to} references an unknown node` });
    for (const s of c.scenarios) {
      for (const n of ids) if (!(n in s.nodeStates)) ctx.addIssue({ code: 'custom', message: `scenario ${s.id} missing state for node ${n}` });
      for (const k of Object.keys(s.nodeStates)) if (!ids.includes(k)) ctx.addIssue({ code: 'custom', message: `scenario ${s.id} has state for unknown node ${k}` });
    }
    if (hasCycle(ids, c.edges)) ctx.addIssue({ code: 'custom', message: 'edges must form a DAG (cycle found)' });
  });

function hasCycle(ids: string[], edges: Array<{ from: string; to: string }>) {
  const indeg = new Map(ids.map((i) => [i, 0]));
  for (const e of edges) indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
  const q = ids.filter((i) => indeg.get(i) === 0);
  let seen = 0;
  while (q.length) {
    const n = q.shift()!;
    seen++;
    for (const e of edges) if (e.from === n) {
      indeg.set(e.to, indeg.get(e.to)! - 1);
      if (indeg.get(e.to) === 0) q.push(e.to);
    }
  }
  return seen !== ids.length;
}

const CURVE_IDS = Object.keys(CURVE_FORMULAS) as [keyof typeof CURVE_FORMULAS, ...(keyof typeof CURVE_FORMULAS)[]];
const CurveSliderSimSchema = z
  .strictObject({
    archetype: z.literal('curve-slider-sim'),
    caption,
    xLabel: nonEmpty,
    yLabel: nonEmpty,
    xRange: z.tuple([z.number(), z.number()]),
    yRange: z.tuple([z.number(), z.number()]),
    formulaId: z.enum(CURVE_IDS),
    sliders: z.array(SliderSchema).min(1).max(4),
    presets: z.array(z.strictObject({ label: nonEmpty, values: z.record(z.string(), z.number()) })).optional(),
    readouts: z.array(z.strictObject({ id, label: nonEmpty, unit: z.string().optional() })).min(1),
  })
  .superRefine((c, ctx) => {
    const f = CURVE_FORMULAS[c.formulaId];
    if (!(c.xRange[0] < c.xRange[1]) || !(c.yRange[0] < c.yRange[1])) ctx.addIssue({ code: 'custom', message: 'xRange/yRange must be increasing' });
    unique(ctx, c.sliders.map((s) => s.id), 'slider');
    for (const s of c.sliders) if (!(s.id in f.params)) ctx.addIssue({ code: 'custom', message: `formula ${c.formulaId} has no parameter "${s.id}" (known: ${Object.keys(f.params).join(', ')})` });
    for (const r of c.readouts) if (!(r.id in f.readouts)) ctx.addIssue({ code: 'custom', message: `formula ${c.formulaId} has no readout "${r.id}" (known: ${Object.keys(f.readouts).join(', ')})` });
    for (const p of c.presets ?? []) {
      for (const [k, v] of Object.entries(p.values)) {
        const s = c.sliders.find((x) => x.id === k);
        if (!s) ctx.addIssue({ code: 'custom', message: `preset "${p.label}" sets unknown slider "${k}"` });
        else if (v < s.min || v > s.max) ctx.addIssue({ code: 'custom', message: `preset "${p.label}" sets ${k} outside its range` });
      }
    }
  });

const CALC_IDS = Object.keys(STAT_CALCULATORS) as [keyof typeof STAT_CALCULATORS, ...(keyof typeof STAT_CALCULATORS)[]];
const AbStatCalculatorSchema = z
  .strictObject({
    archetype: z.literal('ab-stat-calculator'),
    caption,
    calculatorId: z.enum(CALC_IDS),
    sliders: z.array(SliderSchema).min(1).max(4),
    toggles: z.array(ToggleSchema).optional(),
    verdictLabels: z.strictObject({ pass: nonEmpty, fail: nonEmpty }),
  })
  .superRefine((c, ctx) => {
    const calc = STAT_CALCULATORS[c.calculatorId];
    unique(ctx, c.sliders.map((s) => s.id), 'slider');
    for (const s of c.sliders) if (!(s.id in calc.params)) ctx.addIssue({ code: 'custom', message: `calculator ${c.calculatorId} has no parameter "${s.id}" (known: ${Object.keys(calc.params).join(', ')})` });
    for (const t of c.toggles ?? []) if (!(t.id in calc.toggles)) ctx.addIssue({ code: 'custom', message: `calculator ${c.calculatorId} has no toggle "${t.id}"` });
  });

const MatrixCellSchema = z.strictObject({ value: z.number(), display: z.string(), detail: nonEmpty, state: z.enum(['active', 'pruned', 'warn']).optional() });
const MatrixGridExplorerSchema = z
  .strictObject({
    archetype: z.literal('matrix-grid-explorer'),
    caption,
    rowLabels: z.array(nonEmpty).min(1),
    colLabels: z.array(nonEmpty).min(1),
    colorScale: z.enum(['sequential', 'diverging', 'status']),
    slider: SliderSchema.optional(),
    modes: z.array(z.strictObject({ id, label: nonEmpty, cells: z.array(z.array(MatrixCellSchema)), summaryReadout: z.strictObject({ label: nonEmpty, value: nonEmpty }) })).min(1),
  })
  .superRefine((c, ctx) => {
    unique(ctx, c.modes.map((m) => m.id), 'mode');
    if (c.modes.length < 2 && !c.slider) ctx.addIssue({ code: 'custom', message: 'needs ≥ 2 modes or a slider to be interactive' });
    for (const m of c.modes) {
      if (m.cells.length !== c.rowLabels.length) ctx.addIssue({ code: 'custom', message: `mode ${m.id}: ${m.cells.length} rows, expected ${c.rowLabels.length}` });
      widths(ctx, m.cells, c.colLabels.length, `mode ${m.id}`);
    }
  });

const TokenContextMeterSchema = z
  .strictObject({
    archetype: z.literal('token-context-meter'),
    caption,
    maxTokens: z.number().int().positive(),
    presets: z
      .array(
        z.strictObject({
          id,
          label: nonEmpty,
          segments: z.array(z.strictObject({ label: nonEmpty, tokens: z.number().int().nonnegative(), kind: z.enum(['system', 'retrieval', 'history', 'output', 'noise']) })).min(1),
          recallScorePct: z.number().min(0).max(100),
          note: nonEmpty,
        }),
      )
      .min(2),
    sliders: z.array(SliderSchema).optional(),
  })
  .superRefine((c, ctx) => {
    unique(ctx, c.presets.map((p) => p.id), 'preset');
    for (const s of c.sliders ?? []) if (!(CONTEXT_SLIDERS as readonly string[]).includes(s.id)) ctx.addIssue({ code: 'custom', message: `unknown context slider "${s.id}" (known: ${CONTEXT_SLIDERS.join(', ')})` });
  });

const AgentLoopTracerSchema = z
  .strictObject({
    archetype: z.literal('agent-loop-tracer'),
    caption,
    budgetMaxSteps: z.number().int().positive(),
    scenarios: z
      .array(
        z.strictObject({
          id,
          label: nonEmpty,
          steps: z
            .array(
              z.strictObject({
                step: z.number().int().positive(),
                actor: z.enum(['planner', 'tool', 'critic', 'guardrail', 'router', 'memory', 'hook', 'subagent']),
                action: nonEmpty,
                status: z.enum(['ok', 'retry', 'blocked', 'halted']),
                tokens: z.number().int().nonnegative(),
                latencyMs: z.number().nonnegative(),
              }),
            )
            .min(1),
          outcome: z.strictObject({ passed: z.boolean(), summary: nonEmpty }),
        }),
      )
      .min(2),
  })
  .superRefine((c, ctx) => {
    unique(ctx, c.scenarios.map((s) => s.id), 'scenario');
    for (const s of c.scenarios) s.steps.forEach((st, i) => {
      if (st.step !== i + 1) ctx.addIssue({ code: 'custom', message: `scenario ${s.id}: steps must be numbered 1..n in order` });
    });
  });

const SchemaContractValidatorSchema = z
  .strictObject({
    archetype: z.literal('schema-contract-validator'),
    caption,
    baselineSchema: z.array(z.strictObject({ field: nonEmpty, type: nonEmpty, required: z.boolean(), constraint: z.string().optional() })).min(1),
    mutations: z
      .array(
        z.strictObject({
          id,
          label: nonEmpty,
          diffSummary: nonEmpty,
          severity: z.enum(['compatible', 'warning', 'breaking']),
          failingChecks: z.array(nonEmpty),
          downstreamImpact: nonEmpty,
        }),
      )
      .min(2),
  })
  .superRefine((c, ctx) => {
    unique(ctx, c.mutations.map((m) => m.id), 'mutation');
    for (const m of c.mutations) if (m.severity === 'breaking' && !m.failingChecks.length) ctx.addIssue({ code: 'custom', message: `breaking mutation ${m.id} must list failingChecks` });
  });

const DistributionDriftLabSchema = z
  .strictObject({
    archetype: z.literal('distribution-drift-lab'),
    caption,
    metricLabel: nonEmpty,
    baselineBins: z.array(z.number().nonnegative()).min(3),
    binLabels: z.array(nonEmpty).min(3),
    sliders: z.array(SliderSchema).min(1),
    toggles: z.array(ToggleSchema).optional(),
    statLabel: z.enum(DRIFT_STATS),
    alertThreshold: z.number().positive(),
  })
  .superRefine((c, ctx) => {
    if (c.baselineBins.length !== c.binLabels.length) ctx.addIssue({ code: 'custom', message: 'baselineBins and binLabels must have equal length' });
    if (!c.baselineBins.some((b) => b > 0)) ctx.addIssue({ code: 'custom', message: 'baselineBins must contain mass' });
    unique(ctx, c.sliders.map((s) => s.id), 'slider');
    for (const s of c.sliders) if (!(DRIFT_SLIDERS as readonly string[]).includes(s.id)) ctx.addIssue({ code: 'custom', message: `unknown drift slider "${s.id}" (known: ${DRIFT_SLIDERS.join(', ')})` });
    for (const t of c.toggles ?? []) if (!(DRIFT_TOGGLES as readonly string[]).includes(t.id)) ctx.addIssue({ code: 'custom', message: `unknown drift toggle "${t.id}"` });
  });

const FunnelFlowSankeySchema = z
  .strictObject({
    archetype: z.literal('funnel-flow-sankey'),
    caption,
    modes: z
      .array(
        z.strictObject({
          id,
          label: nonEmpty,
          steps: z.array(z.strictObject({ label: nonEmpty, count: z.number().nonnegative(), pctOfStart: z.number().min(0).max(100), dropoffNote: z.string().optional() })).min(2),
          headlineMetric: z.strictObject({ label: nonEmpty, value: nonEmpty }),
        }),
      )
      .min(2),
    slider: SliderSchema.optional(),
  })
  .superRefine((c, ctx) => {
    unique(ctx, c.modes.map((m) => m.id), 'mode');
    if (c.slider) {
      const positions = Math.round((c.slider.max - c.slider.min) / c.slider.step) + 1;
      if (positions !== c.modes.length) ctx.addIssue({ code: 'custom', message: `funnel slider must have exactly one position per mode (${positions} positions, ${c.modes.length} modes)` });
    }
  });

const TreeHierarchySplitSchema = z
  .strictObject({
    archetype: z.literal('tree-hierarchy-split'),
    caption,
    modes: z
      .array(
        z.strictObject({
          id,
          label: nonEmpty,
          root: z.strictObject({
            label: nonEmpty,
            value: z.string(),
            children: z
              .array(
                z.strictObject({
                  label: nonEmpty,
                  value: z.string(),
                  badge: z.string().optional(),
                  children: z.array(z.strictObject({ label: nonEmpty, value: z.string() })).optional(),
                }),
              )
              .optional(),
          }),
          reconciliationNote: nonEmpty,
          rollup: z.enum(['sum', 'none']).optional(),
        }),
      )
      .min(2),
  })
  .superRefine((c, ctx) => unique(ctx, c.modes.map((m) => m.id), 'mode'));

const ArchitectureTradeoffDialSchema = z
  .strictObject({
    archetype: z.literal('architecture-tradeoff-dial'),
    caption,
    axes: z.array(nonEmpty).min(3).max(5),
    options: z.array(z.strictObject({ id, label: nonEmpty, scores: z.array(z.number().min(0).max(100)), bestFor: nonEmpty, avoidWhen: nonEmpty })).min(2),
    presets: z.array(z.strictObject({ id, label: nonEmpty, recommendedOptionId: id, rationale: nonEmpty })).min(1),
  })
  .superRefine((c, ctx) => {
    unique(ctx, c.options.map((o) => o.id), 'option');
    unique(ctx, c.presets.map((p) => p.id), 'preset');
    for (const o of c.options) if (o.scores.length !== c.axes.length) ctx.addIssue({ code: 'custom', message: `option ${o.id}: ${o.scores.length} scores for ${c.axes.length} axes` });
    for (const p of c.presets) if (!c.options.some((o) => o.id === p.recommendedOptionId)) ctx.addIssue({ code: 'custom', message: `preset ${p.id} recommends unknown option ${p.recommendedOptionId}` });
  });

const EvalRubricGraderSchema = z
  .strictObject({
    archetype: z.literal('eval-rubric-grader'),
    caption,
    cases: z
      .array(
        z.strictObject({
          id,
          prompt: nonEmpty,
          outputExcerpt: nonEmpty,
          rubricChecks: z.array(z.strictObject({ criterion: nonEmpty, humanPass: z.boolean(), judgePass: z.boolean(), failureMode: z.string().optional() })).min(1),
        }),
      )
      .min(1),
    strictModeToggleLabel: nonEmpty,
  })
  .superRefine((c, ctx) => unique(ctx, c.cases.map((x) => x.id), 'case'));

const VectorRetrievalLabSchema = z
  .strictObject({
    archetype: z.literal('vector-retrieval-lab'),
    caption,
    queries: z
      .array(
        z.strictObject({
          id,
          queryText: nonEmpty,
          candidates: z
            .array(
              z.strictObject({
                id,
                snippet: nonEmpty,
                bm25Score: z.number().min(0).max(1),
                denseScore: z.number().min(0).max(1),
                rerankScore: z.number().min(0).max(1),
                relevant: z.boolean(),
              }),
            )
            .min(2),
        }),
      )
      .min(1),
    defaultAlpha: z.number().min(0).max(1),
    defaultTopK: z.number().int().positive(),
  })
  .superRefine((c, ctx) => {
    unique(ctx, c.queries.map((q) => q.id), 'query');
    for (const q of c.queries) {
      unique(ctx, q.candidates.map((x) => x.id), `candidate (${q.id})`);
      if (c.defaultTopK > q.candidates.length) ctx.addIssue({ code: 'custom', message: `defaultTopK exceeds candidates for query ${q.id}` });
    }
  });

export const DemoConfigSchema = z.discriminatedUnion('archetype', [
  SqlTableDiffSchema,
  DagPipelineFlowSchema,
  CurveSliderSimSchema,
  AbStatCalculatorSchema,
  MatrixGridExplorerSchema,
  TokenContextMeterSchema,
  AgentLoopTracerSchema,
  SchemaContractValidatorSchema,
  DistributionDriftLabSchema,
  FunnelFlowSankeySchema,
  TreeHierarchySplitSchema,
  ArchitectureTradeoffDialSchema,
  EvalRubricGraderSchema,
  VectorRetrievalLabSchema,
]);

// ───────────────────────────── Terms ─────────────────────────────

/** Sentence count for prose fields (splits on terminal punctuation followed by a capitalized start). */
export function sentences(text: string): number {
  return text
    .trim()
    .split(/(?<=[.!?])\s+(?=[A-Z0-9`(“"])/)
    .filter(Boolean).length;
}

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug must be kebab-case');

/**
 * §6 authoring contract. Two deliberate relaxations for the migrated v1 terms (reported in the
 * Batch 1 notes): `aka` allows up to 8 and `triggerPhrases` up to 24, because v1's curated
 * aliases and symptom phrases drive existing search/reframe behavior.
 */
export const AUTHORING_BOUNDS = {
  aka: [2, 8],
  typicalValues: [2, 4],
  implementationNotes: [3, 5],
  antiPatterns: [3, 5],
  triggerPhrases: [4, 24],
  companionTerms: [2, 4],
  relatedTerms: [3, 5],
  definitionSentences: [2, 4],
  shortMax: 140,
} as const;

const list = ([lo, hi]: readonly [number, number]) => z.array(nonEmpty).min(lo).max(hi);

export const LexiconTermSchema = z
  .strictObject({
    slug,
    term: nonEmpty.max(100),
    aka: list(AUTHORING_BOUNDS.aka),
    domain: DomainSlugSchema,
    short: nonEmpty.max(AUTHORING_BOUNDS.shortMax),
    definition: nonEmpty.refine((d) => {
      const n = sentences(d);
      return n >= AUTHORING_BOUNDS.definitionSentences[0] && n <= AUTHORING_BOUNDS.definitionSentences[1];
    }, 'definition must be 2-4 sentences'),
    voiceLineage: VoiceLineageSchema,
    demoConfig: DemoConfigSchema,
    typicalValues: list(AUTHORING_BOUNDS.typicalValues),
    implementationNotes: list(AUTHORING_BOUNDS.implementationNotes),
    antiPatterns: list(AUTHORING_BOUNDS.antiPatterns),
    triggerPhrases: list(AUTHORING_BOUNDS.triggerPhrases),
    companionTerms: z.array(slug).min(AUTHORING_BOUNDS.companionTerms[0]).max(AUTHORING_BOUNDS.companionTerms[1]),
    relatedTerms: z.array(slug).min(AUTHORING_BOUNDS.relatedTerms[0]).max(AUTHORING_BOUNDS.relatedTerms[1]),
    promptRule: nonEmpty.optional(),
    promptAvoid: nonEmpty.optional(),
  })
  .superRefine((t, ctx) => {
    for (const r of [...t.companionTerms, ...t.relatedTerms]) if (r === t.slug) ctx.addIssue({ code: 'custom', message: `${t.slug} references itself` });
    if (new Set(t.relatedTerms).size !== t.relatedTerms.length) ctx.addIssue({ code: 'custom', message: 'duplicate relatedTerms' });
    if (new Set(t.companionTerms).size !== t.companionTerms.length) ctx.addIssue({ code: 'custom', message: 'duplicate companionTerms' });
  });

// ───────────────────────────── TS ⇄ Zod parity (compile-time) ─────────────────────────────

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Assert<T extends true> = T;
export type _DemoParity = Assert<Same<z.infer<typeof DemoConfigSchema>, DemoConfig>>;
export type _VoiceParity = Assert<Same<z.infer<typeof VoiceLineageSchema>, VoiceLineage>>;
export type _TermParity = Assert<Same<z.infer<typeof LexiconTermSchema>, LexiconTerm>>;
