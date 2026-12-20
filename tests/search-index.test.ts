import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { TERMS } from '../src/data/terms';
import { SYNONYMS } from '../src/data/synonyms';
import { compileCardArchetypes, compileClientIndex, compileServerIndex } from '../src/lib/search/compile';
import { CLIENT_AKA_MAX, CLIENT_SHORT_MAX, COMPACT_ENTRY_KEYS } from '../src/lib/search/clientIndex';
import { LEXICON_INDEX } from '../src/generated/lexiconIndex';
import { CARD_ARCHETYPES, SEARCH_INDEX } from '../src/generated/searchIndex';
import { clientSearch } from '../src/app/search';
import { reframeRequest, searchTerms, sharpenSpec } from '../src/lib/lexicon';

/**
 * Contract change (v3 PR 2): v3 spec §4.1 budget for the Cmd+K index is < 100 KB gzip at the full
 * 825-term v3 catalog (was 45 KB at the 384-term v2 catalog).
 * Contract change (PR B): the catalog grows past the founding data/AI domains (frontend, backend,
 * systems, then queued domain PRs), so the budget rises to 120 KiB (matches ci-guards
 * BUDGET.indexGz) and the projection targets a 1,000-term planning horizon.
 */
const CLIENT_INDEX_GZ_BUDGET = 120 * 1024;
const FULL_CATALOG = 1000;
const gz = (s: string) => gzipSync(s, { level: 9 }).length;

describe('build-time search index', () => {
  it('generated indexes are fresh (recompiling from TERMS + SYNONYMS reproduces them exactly)', () => {
    expect(JSON.parse(JSON.stringify(compileServerIndex(TERMS, SYNONYMS)))).toEqual(LEXICON_INDEX);
    expect(JSON.parse(JSON.stringify(compileClientIndex(TERMS, SYNONYMS)))).toEqual(SEARCH_INDEX);
    expect(compileCardArchetypes(TERMS)).toEqual(CARD_ARCHETYPES);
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
      expect(clientSearch(q)[0]?.s, q).toBe(searchTerms(q)[0]?.term.slug);
    }
    // Contract change (Batch 2 slim index): the client no longer ships trigger phrases, so symptom
    // queries can order the symptom-map targets differently. Each side's top hit must still be in
    // the other's top 3.
    for (const q of ['double count', 'hallucinating sql', 'late events']) {
      const client = clientSearch(q).slice(0, 3).map((h) => h.s);
      const server = searchTerms(q).slice(0, 3).map((h) => h.term.slug);
      expect(client, q).toContain(server[0]);
      expect(server, q).toContain(client[0]);
    }
    expect(clientSearch('churn', { domain: 'customer-segmentation-churn-clv' }).every((h) => h.d === 'customer-segmentation-churn-clv')).toBe(true);
    const harnessHits = clientSearch('agent', { voiceId: 'harness-engineering' });
    expect(harnessHits.length).toBeGreaterThanOrEqual(5);
    expect(harnessHits.every((h) => h.v === 'harness-engineering')).toBe(true);
    expect(harnessHits.map((h) => h.s)).toContain('agent-loop-budget');
    expect(clientSearch('')).toEqual([]);
  });

  it('query words that are Object.prototype keys are ordinary words on server and client (no crash, no phantom postings)', () => {
    for (const q of ['constructor', 'constructor fanout join']) {
      expect(() => searchTerms(q), q).not.toThrow();
      expect(() => clientSearch(q), q).not.toThrow();
    }
    expect(searchTerms('constructor fanout join')[0]?.term.slug).toBe('fanout-join');
    expect(clientSearch('constructor fanout join')[0]?.s).toBe('fanout-join');
  });
});

describe('slim client index (spec §5.1 Cmd+K budget)', () => {
  const file = readFileSync('src/generated/searchIndex.ts', 'utf8');

  // Contract change (v3 spec §4.1): entries are named-key objects { s, t, a, d, v, sh } (was positional
  // tuples + domain/voice dictionaries) so the same object can be served as /api/search-index.json.
  it('ships only slug, term, domain, voice, short aka and the one-liner per term — no prose, demos or postings', () => {
    expect(Object.keys(SEARCH_INDEX).sort()).toEqual(['count', 'entries', 'syn', 'version']);
    expect(SEARCH_INDEX.count).toBe(TERMS.length);
    expect(SEARCH_INDEX.entries).toHaveLength(TERMS.length);
    SEARCH_INDEX.entries.forEach((e, i) => {
      const t = TERMS[i];
      expect(Object.keys(e)).toEqual([...COMPACT_ENTRY_KEYS]);
      expect(e).toEqual({ s: t.slug, t: t.term, a: t.aka.slice(0, CLIENT_AKA_MAX), d: t.domain, v: t.voiceLineage.voiceId, sh: t.short });
      expect(e.sh.length).toBeLessThanOrEqual(CLIENT_SHORT_MAX);
    });
    const fanout = TERMS.find((t) => t.slug === 'fanout-join')!;
    for (const heavy of [fanout.definition, fanout.antiPatterns[0], fanout.implementationNotes[0], fanout.demoConfig.caption, fanout.triggerPhrases.at(-1)!]) {
      expect(file.includes(JSON.stringify(heavy)), heavy).toBe(false);
    }
  });

  it(`gzips under ${CLIENT_INDEX_GZ_BUDGET / 1024} KiB now and projects under it at ${FULL_CATALOG} terms`, () => {
    const bytes = gz(file);
    expect(bytes).toBeLessThan(CLIENT_INDEX_GZ_BUDGET);
    // Linear per-term projection (gzip is sub-linear, so this overestimates the full-catalog size).
    const synonymBytes = gz(JSON.stringify(SEARCH_INDEX.syn));
    const perTerm = (bytes - synonymBytes) / TERMS.length;
    expect(perTerm * FULL_CATALOG + synonymBytes * 2).toBeLessThan(CLIENT_INDEX_GZ_BUDGET);
  });
});

describe('client bundle', () => {
  // The browser ships the compact index only; full records load per slug. A stray import of the
  // catalog would silently re-embed ~1.2 MB of terms into app.js.
  it('src/client.tsx never pulls the full catalog, the server index or audit rules into its module graph', async () => {
    const { build } = await import('esbuild');
    const r = await build({ entryPoints: ['src/client.tsx'], bundle: true, write: false, metafile: true, format: 'esm', jsx: 'automatic', loader: { '.css': 'empty' }, outdir: 'node_modules/.cache/bundle-test', logLevel: 'silent' });
    const inputs = Object.keys(r.metafile.inputs);
    expect(inputs).toContain('src/generated/searchIndex.ts');
    expect(inputs.filter((f) => /src\/data\/(terms\.ts|catalog\.ts|auditRules\.ts|domains\/)|src\/generated\/lexiconIndex|src\/lib\/(lexicon|prompt)\.ts/.test(f))).toEqual([]);
  });
});

describe('compact index compiler', () => {
  it('fails loud on a one-liner over the 125-char client budget instead of truncating it', () => {
    const long = { ...TERMS[0], short: 'x'.repeat(CLIENT_SHORT_MAX + 1) };
    expect(() => compileClientIndex([long, ...TERMS.slice(1)], SYNONYMS)).toThrow(/short > 125/);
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
