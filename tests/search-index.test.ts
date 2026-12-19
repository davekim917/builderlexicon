import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { TERMS } from '../src/data/terms';
import { SYNONYMS } from '../src/data/synonyms';
import { compileClientIndex, compileServerIndex } from '../src/lib/search/compile';
import { CLIENT_AKA_MAX, decodeClientEntries } from '../src/lib/search/clientIndex';
import { LEXICON_INDEX } from '../src/generated/lexiconIndex';
import { SEARCH_INDEX } from '../src/generated/searchIndex';
import { clientSearch } from '../src/app/search';
import { reframeRequest, searchTerms, sharpenSpec } from '../src/lib/lexicon';

/** Spec §7 Batch 5 launch budget for the Cmd+K index, enforced from Batch 2 on. */
const CLIENT_INDEX_GZ_BUDGET = 45 * 1024;
const FULL_CATALOG = 384;
const gz = (s: string) => gzipSync(s, { level: 9 }).length;

describe('build-time search index', () => {
  it('generated indexes are fresh (recompiling from TERMS + SYNONYMS reproduces them exactly)', () => {
    expect(JSON.parse(JSON.stringify(compileServerIndex(TERMS, SYNONYMS)))).toEqual(LEXICON_INDEX);
    expect(JSON.parse(JSON.stringify(compileClientIndex(TERMS, SYNONYMS)))).toEqual(SEARCH_INDEX);
  });

  it('weights fields per spec §5.2 and precomputes IDF and lengths', () => {
    expect(Object.fromEntries(LEXICON_INDEX.fields.map((f, i) => [f, LEXICON_INDEX.weights[i]]))).toEqual({ term: 4, aka: 3, trigger: 3, short: 1.5, definition: 1.5, anti: 1.5, voice: 1.2 });
    expect(LEXICON_INDEX.N).toBe(TERMS.length);
    expect(LEXICON_INDEX.docLen).toHaveLength(TERMS.length);
    expect(LEXICON_INDEX.idf.fanout).toBeGreaterThan(LEXICON_INDEX.idf.data);
  });

  it('client Cmd+K search ranks like the server and filters by domain / voice', () => {
    // Name, alias and prefix queries: identical top hit.
    for (const q of ['chasm trap', 'fano', 'lookahead']) {
      expect(clientSearch(q)[0]?.slug, q).toBe(searchTerms(q)[0]?.term.slug);
    }
    // Contract change (Batch 2 slim index): the client no longer ships trigger phrases, so symptom
    // queries can order the symptom-map targets differently. Each side's top hit must still be in
    // the other's top 3.
    for (const q of ['double count', 'hallucinating sql', 'late events']) {
      const client = clientSearch(q).slice(0, 3).map((h) => h.slug);
      const server = searchTerms(q).slice(0, 3).map((h) => h.term.slug);
      expect(client, q).toContain(server[0]);
      expect(server, q).toContain(client[0]);
    }
    expect(clientSearch('churn', { domain: 'customer-segmentation-churn-clv' }).every((h) => h.domain === 'customer-segmentation-churn-clv')).toBe(true);
    const harnessHits = clientSearch('agent', { voiceId: 'harness-engineering' });
    expect(harnessHits.length).toBeGreaterThanOrEqual(5);
    expect(harnessHits.map((h) => h.slug)).toContain('agent-loop-budget');
    expect(clientSearch('')).toEqual([]);
  });
});

describe('slim client index (spec §5.1 Cmd+K budget)', () => {
  const file = readFileSync('src/generated/searchIndex.ts', 'utf8');

  it('ships only slug, term, domain, voice, short aka and the one-liner per term — no prose, demos or postings', () => {
    expect(Object.keys(SEARCH_INDEX).sort()).toEqual(['domains', 'entries', 'synonyms', 'voices']);
    const entries = decodeClientEntries(SEARCH_INDEX);
    expect(entries).toHaveLength(TERMS.length);
    entries.forEach((e, i) => {
      const t = TERMS[i];
      expect(e).toEqual({ slug: t.slug, term: t.term, domain: t.domain, voiceId: t.voiceLineage.voiceId, aka: t.aka.slice(0, CLIENT_AKA_MAX), short: t.short });
    });
    const fanout = TERMS.find((t) => t.slug === 'fanout-join')!;
    for (const heavy of [fanout.definition, fanout.antiPatterns[0], fanout.implementationNotes[0], fanout.demoConfig.caption, fanout.triggerPhrases.at(-1)!]) {
      expect(file.includes(JSON.stringify(heavy)), heavy).toBe(false);
    }
  });

  it(`gzips under 45 KB now and projects under 45 KB at ${FULL_CATALOG} terms`, () => {
    const bytes = gz(file);
    expect(bytes).toBeLessThan(CLIENT_INDEX_GZ_BUDGET);
    // Linear per-term projection (gzip is sub-linear, so this overestimates the 384-term size).
    const synonymBytes = gz(JSON.stringify(SEARCH_INDEX.synonyms));
    const perTerm = (bytes - synonymBytes) / TERMS.length;
    expect(perTerm * FULL_CATALOG + synonymBytes * 2).toBeLessThan(CLIENT_INDEX_GZ_BUDGET);
  });
});

describe('search engine CPU budget (< 10 ms median, warm, in-process)', () => {
  const median = (fn: () => unknown) => {
    fn(); // warm
    const times: number[] = [];
    for (let i = 0; i < 25; i++) {
      const t0 = performance.now();
      fn();
      times.push(performance.now() - t0);
    }
    return times.sort((a, b) => a - b)[12];
  };

  it.each([
    ['search_terms', () => searchTerms('double counted revenue after a late-arriving backfill')],
    ['reframe_request', () => reframeRequest('design an idempotent CDC backfill into a star schema with dbt incremental models and a semantic layer')],
    ['sharpen_spec', () => sharpenSpec('Incremental dbt model joining orders to order_items for daily revenue, loaded from a Kafka CDC stream with MERGE upserts. A RAG agent answers revenue questions.')],
  ])('%s', (name, fn) => {
    expect(median(fn), `${name} median ms`).toBeLessThan(10);
  });
});
