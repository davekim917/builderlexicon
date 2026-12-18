import { TERMS } from '../src/data/terms';
import { SYNONYMS } from '../src/data/synonyms';
import { compileClientIndex, compileServerIndex } from '../src/lib/search/compile';
import { LEXICON_INDEX } from '../src/generated/lexiconIndex';
import { SEARCH_INDEX } from '../src/generated/searchIndex';
import { clientSearch } from '../src/app/search';
import { searchTerms } from '../src/lib/lexicon';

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
    for (const q of ['double count', 'chasm trap', 'fano', 'lookahead', 'hallucinating sql', 'late events']) {
      expect(clientSearch(q)[0]?.slug, q).toBe(searchTerms(q)[0]?.term.slug);
    }
    expect(clientSearch('churn', { domain: 'customer-segmentation-churn-clv' }).every((h) => h.domain === 'customer-segmentation-churn-clv')).toBe(true);
    expect(clientSearch('agent', { voiceId: 'harness-engineering' }).map((h) => h.slug)).toEqual(['agent-loop-budget']);
    expect(clientSearch('')).toEqual([]);
  });
});
