import { DOMAINS } from '../src/data/domains';
import { VOICES, VOICE_TAXONOMY_ORDER, voiceIdForLineage } from '../src/data/voices';
import { TERMS, TERMS_BY_DOMAIN, SLUG_ALIASES, resolveSlug } from '../src/data/terms';
import { CATALOG, catalogEntry, isCatalogSlug } from '../src/data/catalog';
import { AUDIT_RULES, ANTI_PATTERN_SIGNATURES } from '../src/data/auditRules';
import { SYNONYMS } from '../src/data/synonyms';
import { DemoConfigSchema, LexiconTermSchema } from '../src/data/schema';
import { ARCHETYPE_FIXTURES } from '../src/components/demos';

const slugs = new Set(TERMS.map((t) => t.slug));

/** WCAG relative-luminance contrast ratio. */
function contrast(a: string, b: string) {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('domains & voices', () => {
  // Contract change (PR A + PR B): product-management appended 13th (fuchsia accent), then frontend, backend and systems.
  it('ships the 12 spec domains in order with the spec §5.1 accent tokens, then product-management and the full-stack domains', () => {
    expect(DOMAINS.map((d) => [d.id, d.accent])).toEqual([
      ['data-engineering', '#B45309'],
      ['data-modeling-architecture', '#9A3412'],
      ['analytics-engineering', '#1D4ED8'],
      ['data-governance-contracts-quality', '#4338CA'],
      ['statistics-experimentation-causal', '#7E22CE'],
      ['forecasting-time-series', '#BE185D'],
      ['machine-learning-deep-learning', '#C2410C'],
      ['ai-engineering-llms', '#0F766E'],
      ['agentic-systems-evals', '#0E7490'],
      ['product-behavior-analytics', '#047857'],
      ['customer-segmentation-churn-clv', '#15803D'],
      ['ecommerce-retail-marketing-analytics', '#A16207'],
      ['product-management', '#A21CAF'],
      ['frontend-ui-engineering', '#B91C1C'],
      ['backend-apis-architecture', '#4A7012'],
      ['systems-design-infra', '#475569'],
      ['security-appsec', '#9F1239'],
      ['ui-ux-design', '#6D28D9'],
      ['financial-analysis-investing', '#065F46'],
      ['algorithmic-quant-trading', '#075985'],
      ['ai-image-video-generation', '#9D174D'],
      ['ontology-knowledge-graphs', '#115E59'],
      ['motion-visual-design', '#86198F'],
      ['data-visualization', '#1E40AF'],
      ['game-dev-graphics', '#3730A3'],
    ]);
  });

  it('accents pass WCAG AA (4.5:1) on #FFFFFF and #F7F5F0; dark accents on the dark card', () => {
    for (const d of DOMAINS) {
      expect(contrast(d.accent, '#FFFFFF'), `${d.id} on white`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(d.accent, '#F7F5F0'), `${d.id} on canvas`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(d.accentDark, '#18181B'), `${d.id} dark`).toBeGreaterThanOrEqual(4.5);
    }
  });

  // Contract change (PR A + PR B): two product-management voices and seven full-stack voices join the founding fifteen.
  it('registers the 34 canonical voices and every domain names only registered voices', () => {
    expect(VOICES).toHaveLength(34);
    const ids = new Set(VOICES.map((v) => v.id));
    for (const d of DOMAINS) for (const v of d.canonicalVoices) expect(ids.has(v), `${d.id} → ${v}`).toBe(true);
  });

  it('every domain canonicalVoice has at least one live term in that domain', () => {
    for (const d of DOMAINS) {
      const terms = TERMS_BY_DOMAIN[d.id];
      for (const v of d.canonicalVoices) {
        const count = terms.filter((t) => t.voiceLineage.voiceId === v).length;
        expect(count, `${d.id} declares canonicalVoice ${v} with 0 terms`).toBeGreaterThan(0);
      }
    }
  });

  it('no term duplicates a secondaryVoice practitioner inside primaryVoice', () => {
    const names = (tag: string) =>
      tag
        .split(' · ')[0]
        .split(' / ')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    for (const t of TERMS) {
      if (!t.voiceLineage.secondaryVoice) continue;
      const primary = new Set(names(t.voiceLineage.primaryVoice));
      for (const sec of names(t.voiceLineage.secondaryVoice)) {
        expect(primary.has(sec), `${t.slug}: "${sec}" duplicated in primaryVoice "${t.voiceLineage.primaryVoice}" and secondaryVoice "${t.voiceLineage.secondaryVoice}"`).toBe(false);
      }
    }
  });

  // v3 spec §1.3: each voice sits under one primary domain with a verbatim plain-English descriptor.
  it('maps every voice to its v3 §1.3 primary domain and descriptor; counts sum to the catalog with 0 orphans', () => {
    expect(Object.fromEntries(VOICES.map((v) => [v.id, [v.primaryDomain, v.descriptor]]))).toEqual({
      'joe-reis': ['data-engineering', 'Data lifecycle & pipelines'],
      'martin-kleppmann': ['data-engineering', 'Distributed streams & storage'],
      'kimball-inmon-linstedt': ['data-modeling-architecture', 'Star schema, 3NF & Data Vault'],
      'tristan-handy-dbt': ['analytics-engineering', 'SQL models & semantic layers'],
      'chad-sanderson': ['data-governance-contracts-quality', 'Data contracts & shift-left'],
      'kohavi-pearl': ['statistics-experimentation-causal', 'A/B tests & causal DAGs'],
      'rob-hyndman': ['forecasting-time-series', 'Forecasting & time series'],
      'andrew-ng': ['machine-learning-deep-learning', 'Data-centric ML & error analysis'],
      'andrej-karpathy': ['ai-engineering-llms', 'LLMs, tokenization & context'],
      'huyen-husain-yan-liu': ['ai-engineering-llms', 'ML systems, RAG & AI evals'],
      'harness-engineering': ['agentic-systems-evals', 'Skills, hooks & agent loops'],
      'context-security-practitioners': ['agentic-systems-evals', 'Context isolation & prompt security'],
      'brian-balfour-reforge': ['product-behavior-analytics', 'Growth loops, retention & funnels'],
      'peter-fader': ['customer-segmentation-churn-clv', 'Customer base audits & CLV'],
      'sharp-binet': ['ecommerce-retail-marketing-analytics', 'Brand growth, MMM & attribution'],
      // Contract change (PR A): +product-management domain (approved registry entries; not in the v3 §1.3 table).
      'rachitsky-saarinen': ['product-management', 'Product leadership & craft shipping'],
      'torres-singer': ['product-management', 'Continuous discovery & Shape Up'],
      'abramov-comeau': ['frontend-ui-engineering', 'React & CSS mental models'],
      'kowalski-freiberg': ['frontend-ui-engineering', 'Design engineering, motion & craft'],
      'addy-osmani': ['frontend-ui-engineering', 'Web performance & Core Web Vitals'],
      'leach-brooker': ['backend-apis-architecture', 'APIs, Postgres reliability & overload'],
      'ousterhout-fowler': ['backend-apis-architecture', 'Deep modules, refactoring & migrations'],
      'hightower-google-sre': ['systems-design-infra', 'Cloud infra, SLOs & error budgets'],
      'charity-majors': ['systems-design-infra', 'Observability & high-cardinality events'],
      'owasp-security-engineering': ['security-appsec', 'AppSec, threat modeling & crypto'],
      'norman-wroblewski-design': ['ui-ux-design', 'UX craft, accessibility & tokens'],
      'damodaran-buffett': ['financial-analysis-investing', 'Valuation, corporate finance & VC'],
      'bogle-fama-portfolio': ['financial-analysis-investing', 'Portfolios, factors & tax-aware investing'],
      'lopez-de-prado-thorp': ['algorithmic-quant-trading', 'Quant backtests, execution & risk'],
      'ai-creative-direction': ['ai-image-video-generation', 'AI imaging, video & direction'],
      'meadows-ontology-systems': ['ontology-knowledge-graphs', 'Ontologies, GraphRAG & loops'],
      'thomas-johnston-motion': ['motion-visual-design', 'Animation, grids & graphic design'],
      'tufte-munzner-viz': ['data-visualization', 'Visual encoding & honest charts'],
      'carmack-nystrom-gamedev': ['game-dev-graphics', 'Game loops, shaders & netcode'],
    });
    // Filter order groups by primary domain in canonical domain order.
    const domainIdx = (id: string) => DOMAINS.findIndex((d) => d.id === VOICES.find((v) => v.id === id)!.primaryDomain);
    const order = VOICE_TAXONOMY_ORDER.map(domainIdx);
    expect([...VOICE_TAXONOMY_ORDER].sort()).toEqual(VOICES.map((v) => v.id).sort());
    expect(order).toEqual([...order].sort((a, b) => a - b));
    // Every voice has terms in its own primary domain (so it is pinned there), and the counts tile the catalog.
    const counts = VOICES.map((v) => TERMS.filter((t) => t.voiceLineage.voiceId === v.id).length);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(TERMS.length);
    expect(counts.every((n) => n > 0)).toBe(true);
    for (const v of VOICES) expect(TERMS.some((t) => t.voiceLineage.voiceId === v.id && t.domain === v.primaryDomain), v.id).toBe(true);
  });
});

describe('spec §6 master catalog', () => {
  // Contract change (v3 PR 2): the catalog gains the 129 v3 spec §3.3 rows for Domains 1–3 (+48, +33, +48).
  // Contract change (PR A + PR B): product-management and Domains 14–16 (frontend, backend, systems) add 18 rows each.
  it('indexes 1261 unique slugs across 25 domains, all mapped to a known archetype', () => {
    expect(CATALOG).toHaveLength(1261);
    expect(new Set(CATALOG.map((e) => e.slug)).size).toBe(1261);
    expect(DOMAINS.map((d) => CATALOG.filter((e) => e.domain === d.id).length)).toEqual([76, 65, 75, 56, 70, 55, 73, 77, 74, 56, 52, 58, 51, 52, 51, 50, 30, 29, 31, 31, 30, 30, 28, 30, 31]);
    for (const e of CATALOG) expect(ARCHETYPE_FIXTURES[e.archetype], e.slug).toBeDefined();
  });

  it('every live term matches its catalog row (title, domain, archetype, primaryVoice) and canonical voiceId', () => {
    for (const t of TERMS) {
      const row = catalogEntry(t.slug);
      expect(row, t.slug).toBeDefined();
      expect([t.term, t.domain, t.demoConfig.archetype, t.voiceLineage.primaryVoice], t.slug).toEqual([row!.term, row!.domain, row!.archetype, row!.voice]);
      expect(t.voiceLineage.voiceId, t.slug).toBe(voiceIdForLineage(row!.voice));
    }
  });

  it('every catalog lineage tag resolves to a registered voice via its first-named practitioner', () => {
    for (const e of CATALOG) expect(voiceIdForLineage(e.voice), `${e.slug}: ${e.voice}`).toBeDefined();
    expect(voiceIdForLineage('Martin Kleppmann / Joe Reis')).toBe('martin-kleppmann');
    expect(voiceIdForLineage('Bill Inmon · Enterprise DW')).toBe('kimball-inmon-linstedt');
    expect(voiceIdForLineage('Tristan Handy / dbt Labs')).toBe('tristan-handy-dbt');
    expect(voiceIdForLineage('Nobody · Nothing')).toBeUndefined();
  });
});

const V1_SLUGS = [
        'table-grain', 'fanout-join', 'semantic-layer', 'metric-registry', 'scd-type-2', 'incremental-materialization', 'golden-queries',
        'idempotency', 'backfill', 'change-data-capture', 'data-contract', 'freshness-sla', 'partition-pruning', 'late-arriving-data',
        'cohort-retention', 'logo-vs-net-dollar-retention', 'funnel-conversion-window', 'rfm-segmentation', 'sessionization', 'survivorship-bias',
        'simpsons-paradox', 'data-leakage', 'walk-forward-validation', 'precision-recall-threshold', 'calibration-curve', 'adstock-diminishing-returns',
        'prediction-interval', 'concept-drift', 'eval-harness', 'rag-chunking-hybrid-search', 'tool-calling-schema', 'context-rot', 'llm-as-a-judge',
        'deterministic-guardrails', 'agent-loop-budget',
];

describe('live catalog (25 domains, 1261 terms)', () => {
  it('ships all 1261 terms across 25 wired domains', () => {
    expect(TERMS).toHaveLength(1261);
    expect(slugs.size).toBe(1261);
    expect(DOMAINS.map((d) => TERMS_BY_DOMAIN[d.id].length)).toEqual([76, 65, 75, 56, 70, 55, 73, 77, 74, 56, 52, 58, 51, 52, 51, 50, 30, 29, 31, 31, 30, 30, 28, 30, 31]);
    // Hand-authored post-v3 domain: live terms equal its catalog rows, in order.
    expect(TERMS_BY_DOMAIN['product-management'].map((t) => t.slug)).toEqual(CATALOG.filter((e) => e.domain === 'product-management').map((e) => e.slug));
    expect(Object.keys(TERMS_BY_DOMAIN)).toEqual(DOMAINS.map((d) => d.id));
    // Domains 1–3 and 13–15 hold exactly their catalog rows, in catalog order.
    for (const d of [...DOMAINS.slice(0, 3), ...DOMAINS.slice(12)]) expect(TERMS_BY_DOMAIN[d.id].map((t) => t.slug), d.id).toEqual(CATALOG.filter((e) => e.domain === d.id).map((e) => e.slug));
  });

  it('keeps the full v1 slug set live (zero-breakage migration)', () => {
    for (const s of V1_SLUGS) expect(slugs.has(s), s).toBe(true);
  });

  // Contract change: a term that absorbed or replaced another keeps the old names as aliases, so it may use the schema's full 8.
  it('new (non-v1) terms meet the strict §6 bounds: 2–5 aka (8 with inherited names), 4–8 trigger phrases', () => {
    const inherited = new Set(Object.values(SLUG_ALIASES));
    for (const t of TERMS.filter((x) => !V1_SLUGS.includes(x.slug))) {
      expect(t.aka.length, `${t.slug} aka`).toBeGreaterThanOrEqual(2);
      expect(t.aka.length, `${t.slug} aka`).toBeLessThanOrEqual(inherited.has(t.slug) ? 8 : 5);
      expect(t.triggerPhrases.length, `${t.slug} triggerPhrases`).toBeGreaterThanOrEqual(4);
      expect(t.triggerPhrases.length, `${t.slug} triggerPhrases`).toBeLessThanOrEqual(8);
    }
  });

  it.each(TERMS.map((t) => [t.slug, t] as const))('%s passes the Zod authoring contract', (_slug, t) => {
    const r = LexiconTermSchema.safeParse(t);
    expect(r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)).toEqual([]);
  });

  it('cross-references resolve to live terms or planned catalog slugs; none self-reference', () => {
    for (const t of TERMS) {
      for (const r of [...t.relatedTerms, ...t.companionTerms]) {
        expect(slugs.has(r) || isCatalogSlug(r), `${t.slug} → ${r}`).toBe(true);
        expect(r).not.toBe(t.slug);
      }
    }
    // Every reference is live (no dangling chips in the UI).
    for (const t of TERMS) for (const r of [...t.relatedTerms, ...t.companionTerms]) expect(slugs.has(r), `${t.slug} → ${r}`).toBe(true);
  });

  it('rejects contract violations (negative controls for the schema itself)', () => {
    const t = TERMS.find((x) => x.slug === 'table-grain')!;
    const bad = (patch: Record<string, unknown>) => LexiconTermSchema.safeParse({ ...t, ...patch }).success;
    expect(bad({ antiPatterns: t.antiPatterns.slice(0, 2) })).toBe(false);
    expect(bad({ definition: 'One sentence only.' })).toBe(false);
    expect(bad({ domain: 'ml-forecasting' })).toBe(false);
    expect(bad({ voiceLineage: { ...t.voiceLineage, traditionNote: 'Kimball said “declare the grain”.' } })).toBe(false);
    expect(bad({ extra: true })).toBe(false);
    expect(bad({ demoConfig: { ...t.demoConfig, archetype: 'curve-slider-sim' } })).toBe(false);
  });

  it('resolves slug aliases (including the v1 task-brief names) to canonical slugs', () => {
    expect(resolveSlug('data-leakage-lookahead-bias')).toBe('data-leakage');
    expect(resolveSlug('hybrid-search')).toBe('rag-chunking-hybrid-search');
    expect(resolveSlug('tool-use-guardrails')).toBe('deterministic-guardrails');
    expect(resolveSlug('FANOUT-JOIN')).toBe('fanout-join');
    expect(resolveSlug('nope')).toBeUndefined();
    for (const [alias, target] of Object.entries(SLUG_ALIASES)) {
      expect(slugs.has(target), alias).toBe(true);
      expect(slugs.has(alias), `alias ${alias} shadows a real slug`).toBe(false);
    }
  });

  it('audit rules and anti-pattern signatures reference live slugs; synonym targets are catalog slugs', () => {
    for (const rule of AUDIT_RULES) for (const req of rule.requires) expect(slugs.has(req.slug), `${rule.id} → ${req.slug}`).toBe(true);
    for (const sig of ANTI_PATTERN_SIGNATURES) expect(slugs.has(sig.slug), String(sig.pattern)).toBe(true);
    for (const s of SYNONYMS) for (const slug of s.slugs) expect(isCatalogSlug(slug), `${s.phrases[0]} → ${slug}`).toBe(true);
  });
});

describe('demo configs (14 archetypes)', () => {
  it('ships one canonical spec §3 fixture per archetype, each valid', () => {
    expect(Object.keys(ARCHETYPE_FIXTURES)).toHaveLength(14);
    for (const [archetype, { config }] of Object.entries(ARCHETYPE_FIXTURES)) {
      expect(config.archetype).toBe(archetype);
      const r = DemoConfigSchema.safeParse(config);
      expect(r.success ? [] : r.error.issues.map((i) => `${archetype} ${i.path.join('.')}: ${i.message}`)).toEqual([]);
    }
  });

  it('rejects configs that reference unknown engine ids or inconsistent shapes', () => {
    const f = ARCHETYPE_FIXTURES;
    const ok = (c: unknown) => DemoConfigSchema.safeParse(c).success;
    expect(ok({ ...f['curve-slider-sim'].config, readouts: [{ id: 'nope', label: 'x' }] })).toBe(false);
    expect(ok({ ...f['curve-slider-sim'].config, sliders: [{ id: 'notAParam', label: 'x', min: 0, max: 1, step: 0.1, defaultValue: 0.5 }] })).toBe(false);
    expect(ok({ ...f['ab-stat-calculator'].config, toggles: [{ id: 'bogus', label: 'x', defaultChecked: false }] })).toBe(false);
    expect(ok({ ...f['dag-pipeline-flow'].config, edges: [{ from: 'raw', to: 'ghost' }] })).toBe(false);
    expect(ok({ ...f['dag-pipeline-flow'].config, edges: [...f['dag-pipeline-flow'].config.edges, { from: 'bi', to: 'raw' }] })).toBe(false);
    expect(ok({ ...f['matrix-grid-explorer'].config, colLabels: ['W1', 'W2'] })).toBe(false);
    expect(ok({ ...f['architecture-tradeoff-dial'].config, axes: ['a', 'b', 'c'] })).toBe(false);
    expect(ok({ ...f['distribution-drift-lab'].config, statLabel: 'Vibes' })).toBe(false);
    expect(ok({ ...f['funnel-flow-sankey'].config, slider: { id: 's', label: 'x', min: 0, max: 5, step: 1, defaultValue: 0 } })).toBe(false);
  });
});
