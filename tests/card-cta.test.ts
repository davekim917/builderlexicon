import { CARD_CTA_FALLBACK, CARD_CTA_LABELS, getCardCtaLabel } from '../src/components/demos/cardCta';
import { ARCHETYPE_LABELS } from '../src/components/demos/labels';
import { TERMS, getTerm } from '../src/data/terms';
import type { DemoArchetypeId } from '../src/data/types';
import { handle } from '../src/router';

/** Cleanup spec §4 table, verbatim — the independent contract cardCta.ts must match. */
const SPEC_CTA: Record<DemoArchetypeId, string> = {
  'sql-table-diff': 'Run the query',
  'dag-pipeline-flow': 'Trace the DAG',
  'curve-slider-sim': 'Tune the curve',
  'ab-stat-calculator': 'Run the test',
  'matrix-grid-explorer': 'Explore the grid',
  'token-context-meter': 'Fill the window',
  'agent-loop-tracer': 'Step the loop',
  'schema-contract-validator': 'Break the contract',
  'distribution-drift-lab': 'Shift the drift',
  'funnel-flow-sankey': 'Switch definitions',
  'tree-hierarchy-split': 'Check the roll-up',
  'architecture-tradeoff-dial': 'Weigh the options',
  'eval-rubric-grader': 'Grade the output',
  'vector-retrieval-lab': 'Tune retrieval',
};
// Archetypes from two runtime sources: the badge-label registry and every live term's demoConfig.
const ARCHETYPES = [...new Set([...Object.keys(ARCHETYPE_LABELS), ...TERMS.map((t) => t.demoConfig.archetype)])] as DemoArchetypeId[];

describe('card CTA labels (cardCta.ts)', () => {
  it('covers exactly the archetypes in the registry and in live terms, matching the spec table', () => {
    expect(Object.keys(CARD_CTA_LABELS).sort()).toEqual([...ARCHETYPES].sort());
    expect(CARD_CTA_LABELS).toEqual(SPEC_CTA);
  });

  it.each(ARCHETYPES)('%s → verb-first 2–3 word label with no arrow glyph or retired phrase', (a) => {
    const label = getCardCtaLabel(a);
    expect(label).toBe(SPEC_CTA[a]);
    const words = label.split(/\s+/);
    expect(words.length).toBeGreaterThanOrEqual(2);
    expect(words.length).toBeLessThanOrEqual(3);
    expect(label[0]).toBe(label[0].toUpperCase());
    expect(label).not.toMatch(/[→←↗]/);
    expect(label).not.toMatch(/see it live/i);
    expect(label).not.toMatch(/\d/);
  });

  it('falls back to "Open entry" when a card has no or an unknown archetype', () => {
    expect(CARD_CTA_FALLBACK).toBe('Open entry');
    expect(getCardCtaLabel(undefined)).toBe('Open entry');
    expect(getCardCtaLabel('not-an-archetype' as DemoArchetypeId)).toBe('Open entry');
  });
});

describe('card CTA in server-rendered grids', () => {
  it.each(['/', '/domains/agentic-systems-evals'])('%s: every card CTA shows its term archetype label, chevron SVG and Label-in-Name aria-label', async (path) => {
    const html = await (await handle(new Request(`https://builderlexicon.com${path}`))).text();
    expect(html).not.toMatch(/see it live/i);
    const cards = [...html.matchAll(/<article class="term-card"[^>]*data-slug="([^"]+)"[\s\S]*?<\/article>/g)];
    expect(cards.length).toBeGreaterThan(0);
    const seen = new Set<string>();
    for (const [card, slug] of cards) {
      const term = getTerm(slug)!;
      const expected = SPEC_CTA[term.demoConfig.archetype];
      const cta = card.match(/<a [^>]*class="card-cta press"[^>]*>([\s\S]*?)<\/a>/);
      expect(cta, slug).not.toBeNull();
      expect(cta![0], slug).toContain('data-card-link');
      expect(cta![0], slug).toContain(`aria-label="${expected}: ${term.term.replace(/&/g, '&amp;').replace(/'/g, '&#x27;')}"`);
      expect(cta![1], slug).toMatch(new RegExp(`^<span class="card-cta-label">${expected}</span><svg class="card-cta-chevron"[^>]*aria-hidden="true"`));
      expect(cta![1], slug).not.toMatch(/[→←↗]/);
      seen.add(expected);
    }
    // A mixed grid shows several distinct verbs, not one generic phrase.
    expect(seen.size).toBeGreaterThanOrEqual(4);
  });
});
