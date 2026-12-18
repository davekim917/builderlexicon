import { DOMAINS } from '../src/data/domains';
import { TERMS, SLUG_ALIASES, resolveSlug } from '../src/data/terms';
import { AUDIT_RULES } from '../src/data/auditRules';
import { DEMOS } from '../src/components/demos';

const slugs = new Set(TERMS.map((t) => t.slug));

describe('domains', () => {
  it('ships exactly the 5 spec domains with their WCAG AA accent + tint tokens', () => {
    expect(DOMAINS.map((d) => [d.id, d.accent, d.tint])).toEqual([
      ['analytics-engineering', '#1D4ED8', '#EFF6FF'],
      ['data-engineering', '#B45309', '#FFFBEB'],
      ['product-retention-analytics', '#047857', '#ECFDF5'],
      ['ml-forecasting', '#C2410C', '#FFF7ED'],
      ['agentic-ai-engineering', '#0F766E', '#F0FDFA'],
    ]);
  });
});

describe('terms catalog', () => {
  it('has 35 terms, 7 per domain, unique slugs, valid domains', () => {
    expect(TERMS).toHaveLength(35);
    expect(slugs.size).toBe(35);
    for (const d of DOMAINS) expect(TERMS.filter((t) => t.domain === d.id)).toHaveLength(7);
    for (const t of TERMS) expect(DOMAINS.map((d) => d.id)).toContain(t.domain);
  });

  it.each(TERMS.map((t) => [t.slug, t] as const))('%s has complete content', (_slug, t) => {
    expect(t.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    for (const field of ['term', 'short', 'definition', 'demoLabel', 'whatYouAreSeeing', 'promptRule', 'promptAvoid'] as const) {
      expect(t[field].trim().length, field).toBeGreaterThan(3);
    }
    expect(t.definition.length).toBeGreaterThan(60);
    for (const list of [t.aka, t.typicalValues, t.implementationNotes, t.antiPatterns, t.relatedTerms, t.triggerPhrases, t.companionTerms]) {
      expect(list.length).toBeGreaterThan(0);
      for (const item of list) expect(item.trim()).not.toBe('');
    }
    expect(t.antiPatterns.length).toBeGreaterThanOrEqual(2);
    for (const r of [...t.relatedTerms, ...t.companionTerms]) {
      expect(slugs.has(r), `${t.slug} → ${r}`).toBe(true);
      expect(r).not.toBe(t.slug);
    }
  });

  it('maps every demoId to its own registered interactive demo component (1:1, no extras)', () => {
    const ids = TERMS.map((t) => t.demoId);
    expect(new Set(ids).size).toBe(35);
    expect(Object.keys(DEMOS).sort()).toEqual([...ids].sort());
    for (const id of ids) expect(typeof DEMOS[id]).toBe('function');
  });

  it('resolves slug aliases (including the task-brief names) to canonical slugs', () => {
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

  it('audit rules only reference real slugs', () => {
    for (const rule of AUDIT_RULES) for (const req of rule.requires) expect(slugs.has(req.slug), `${rule.id} → ${req.slug}`).toBe(true);
  });
});
