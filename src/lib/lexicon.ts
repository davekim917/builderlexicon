import { BRAND, originUrls } from '../config/brand';
import { DOMAINS, getDomain } from '../data/domains';
import { TERMS, getTerm, promptAvoid, promptRule, resolveSlug, termIndex, termsInDomain } from '../data/terms';
import { getVoice } from '../data/voices';
import { ANTI_PATTERN_SIGNATURES, AUDIT_RULES, type Severity } from '../data/auditRules';
import type { Domain, DomainSlug, LexiconTerm, SynthesisMode, VoiceId } from '../data/types';
import { ARCHETYPE_LABELS } from '../components/demos/labels';
import { getLexiconIndex } from '../generated/lexiconIndex';
import type { ServerIndex } from './search/compile';
import { SKILL_MD_PRODUCTION_ORIGIN, SKILL_MD_TEMPLATE } from '../content/skillMd';
import { bm25f, bm25MatchedCount, correctOovToken, hydrateIndex, matchReason, namesFor, parseQuery, searchIndex, synonymHits, type Bm25Acc } from './search/engine';
import { STOPWORDS, containsPhrase, levenshtein, stem, stemmedSeq, tokens, wordTokens } from './search/text';
import { renderCliScript } from './cliSource';

// ───────────────────────────── Precompiled index (build time) ─────────────────────────────

type PhraseEntry = {
  doc: number;
  kind: 0 | 1;
  seq: string[];
  phrase: string;
  contentStemLen: number;
  isGeneric: boolean;
  acronymRe?: RegExp;
  lowerWordRe?: RegExp;
  contextCueRe?: RegExp;
  syntaxRe?: RegExp;
  explicitAcronymRe?: RegExp;
};
let cachedIndex: ReturnType<typeof hydrateIndex<ServerIndex>> | undefined;
let cachedNames: ReturnType<typeof namesFor> | undefined;
let cachedPhrases: PhraseEntry[] | undefined;
let cachedPhraseLookup:
  | {
      byFirstTok: Map<string, PhraseEntry[]>;
      rawGuardPhrases: PhraseEntry[];
      nonSyntaxIdentityStems: Map<number, Set<string>>;
    }
  | undefined;
let cachedDocAcronymGuards: Map<number, Map<string, PhraseEntry>> | undefined;
let cachedDocSyntaxGuards: Map<number, Map<string, RegExp>> | undefined;
let cachedSameDomainCompanions: number[][] | undefined;
let cachedDocIdentityStems:
  | {
      titleStems: string[][];
      multiTokenAkaStems: string[][][];
      allIdentityStems: Set<string>[];
    }
  | undefined;

/** Short English words / code identifiers that collide with uppercase acronyms (DiD, LATE, STR, ATE, MinT, LoAF, etc.). */
const AMBIGUOUS_SHORT_ACRONYMS = new Set(['did', 'late', 'ate', 'str', 'iv', 'dd', 'mint', 'cup', 'ped', 'rop', 'loaf']);

/** Domain-specific context cues that allow an ambiguous short acronym to match in lowercase. */
const ACRONYM_CONTEXT_CUES: Record<string, RegExp> = {
  did: /\b(?:run|use|using|estimate|apply)\s+did\b|\b(parallel trends|staggered (?:adoption|treatment|did)|twfe|event study|quasi[- ]experiment)\b/i,
  iv: /\b(estimat\w*|causal|endogen\w*|2sls|two[- ]stage|instrument\w*|elasticity|exogen\w*|wald|complier\w*)\b/i,
  ate: /\b(treatment|causal|experiment\w*|counterfactual|uplift|cate|itt|rct|a\/b|ab test|variant|control|effect)\b/i,
  late: /\b(complier\w*|instrument\w*|encouragement|2sls|causal|treatment effect|itt|non[- ]compliance)\b/i,
  str: /\b(skus?|retail|inventory|wos|weeks of supply|sell[- ]through|merch\w*|assortment|seasonal|markdown|gmroi)\b/i,
  dd: /\b(double[- ]descent|interpolation|overparam\w*)\b/i,
  mint: /\b(hierarch\w*|reconcil\w*|forecast\w*|coherent)\b/i,
  ped: /\b(elasticity|price|demand|pricing|markdown)\b/i,
  rop: /\b(reorder|inventory|lead time|safety stock|skus?|supply chain)\b/i,
  loaf: /\b(long animation frames?|main[- ]thread|inp|jank|animation frame|scheduler\.yield|yield(?:s|ing)? to (?:the )?main[- ]thread|render(?:ing)?\s+(?:block|jank|frame|lag|stall))\b/i,
};

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function acronymGuard(phrase: string, seqLen: number): { acronymRe: RegExp; lowerWordRe?: RegExp; contextCueRe?: RegExp } | undefined {
  if (seqLen !== 1 || !/[A-Z]/.test(phrase)) return undefined;
  const lower = phrase.toLowerCase();
  if (!STOPWORDS.has(lower) && !AMBIGUOUS_SHORT_ACRONYMS.has(lower) && !(lower.length <= 2 && /^[a-z]+$/.test(lower))) {
    return undefined;
  }
  const upper = phrase.toUpperCase();
  const alts = upper === phrase ? escapeRegex(phrase) : `${escapeRegex(phrase)}|${escapeRegex(upper)}`;
  const acronymRe = new RegExp(`(?<![A-Za-z0-9_])(?:${alts})(?![A-Za-z0-9_])`);
  const contextCueRe = ACRONYM_CONTEXT_CUES[lower];
  const lowerWordRe = contextCueRe ? new RegExp(`(?<![A-Za-z0-9_])${escapeRegex(lower)}(?![A-Za-z0-9_])`, 'i') : undefined;
  return { acronymRe, lowerWordRe, contextCueRe };
}

function matchesAcronymGuard(
  rawText: string,
  g: { acronymRe?: RegExp; lowerWordRe?: RegExp; contextCueRe?: RegExp },
  cueText = rawText,
): boolean {
  if (!g.acronymRe) return true;
  if (g.acronymRe.test(rawText)) return true;
  if (!g.lowerWordRe || !g.lowerWordRe.test(rawText)) return false;
  return Boolean((g.contextCueRe && g.contextCueRe.test(cueText)) || (cueText !== rawText && g.acronymRe.test(cueText)));
}

/** Guard 1-token syntax-decorated aliases (`::part`, `expand()`) so punctuation stripping never matches plain English ("part", "expand (all)"). */
function syntaxAliasGuard(phrase: string, seqLen: number): RegExp | undefined {
  if (seqLen !== 1) return undefined;
  if (phrase.startsWith('::')) return new RegExp(`::${escapeRegex(phrase.slice(2))}(?![A-Za-z0-9_-])`, 'i');
  if (phrase.endsWith('()')) {
    const fn = escapeRegex(phrase.slice(0, -2));
    // Airflow's expand() only takes keyword args or empty parens; any other `fn()` alias allows positional args without whitespace before `(`.
    return phrase.toLowerCase() === 'expand()'
      ? new RegExp(`(?<![A-Za-z0-9_])${fn}\\(\\s*(?:\\)|[A-Za-z_][A-Za-z0-9_]*\\s*=)`, 'i')
      : new RegExp(`(?<![A-Za-z0-9_])${fn}\\(`, 'i');
  }
  return undefined;
}

function getSearchIndex() {
  if (!cachedIndex) {
    const idx = hydrateIndex(getLexiconIndex());
    // Fail loud on a stale index: postings are addressed by catalog position.
    if (idx.slugs.length !== TERMS.length || idx.slugs.some((s, i) => s !== TERMS[i].slug)) {
      throw new Error('[builderlexicon] src/generated/lexiconIndex.ts is stale — run `npm run build:index`');
    }
    cachedIndex = idx;
  }
  return cachedIndex;
}

function getNames() {
  return (cachedNames ??= namesFor(TERMS));
}

function getPhrases(): PhraseEntry[] {
  return (cachedPhrases ??= getSearchIndex().phrases.map(([doc, kind, seqStr, phrase]) => {
    const seq = seqStr.split(' ');
    const guard = kind === 1 ? acronymGuard(phrase, seq.length) : undefined;
    // Acronym-guarded aliases (e.g. uppercase LATE) already enforce case/context guards, so never generic-demote them.
    const isGeneric =
      !guard &&
      ((seq.length === 1 && GENERIC_SINGLE_WORD_TRIGGERS.has(seq[0])) ||
        (seq.length > 1 && GENERIC_MULTI_WORD_TRIGGERS.has(seqStr)));
    const syntaxRe = syntaxAliasGuard(phrase, seq.length);
    const explicitAcronymRe =
      kind === 1 && !guard && phrase.length >= 2 && phrase === phrase.toUpperCase() && /[A-Z]{2,}/.test(phrase)
        ? new RegExp(`(?<![A-Za-z0-9_])${escapeRegex(phrase)}(?![A-Za-z0-9_])`)
        : undefined;
    const contentStemLen = uniqueContentStems(phrase).length || 1;
    return {
      doc,
      kind,
      seq,
      phrase,
      contentStemLen,
      isGeneric,
      ...(guard ?? {}),
      ...(syntaxRe ? { syntaxRe } : {}),
      ...(explicitAcronymRe ? { explicitAcronymRe } : {}),
    };
  }));
}

function getDocSyntaxGuards(): Map<number, Map<string, RegExp>> {
  if (!cachedDocSyntaxGuards) {
    cachedDocSyntaxGuards = new Map();
    for (const p of getPhrases()) {
      if (!p.syntaxRe || p.seq.length !== 1) continue;
      let byTok = cachedDocSyntaxGuards.get(p.doc);
      if (!byTok) cachedDocSyntaxGuards.set(p.doc, (byTok = new Map()));
      const prev = byTok.get(p.seq[0]);
      byTok.set(p.seq[0], prev ? new RegExp(`(?:${prev.source}|${p.syntaxRe.source})`, 'i') : p.syntaxRe);
    }
  }
  return cachedDocSyntaxGuards;
}

function getPhraseLookup() {
  if (!cachedPhraseLookup) {
    const byFirstTok = new Map<string, PhraseEntry[]>();
    const rawGuardPhrases: PhraseEntry[] = [];
    const syntaxDocs = new Set<number>();
    for (const p of getPhrases()) {
      if (p.syntaxRe) syntaxDocs.add(p.doc);
      // Acronym-guarded and syntax-guarded 1-token entries test raw text directly so slash-separated
      // acronyms ("DiD/IV") and dotted calls ("task.expand(day=dates)") match regardless of word boundaries.
      if (p.acronymRe || p.syntaxRe) {
        rawGuardPhrases.push(p);
        continue;
      }
      const first = p.seq[0];
      if (!first) continue;
      let list = byFirstTok.get(first);
      if (!list) byFirstTok.set(first, (list = []));
      list.push(p);
    }
    const nonSyntaxIdentityStems = new Map<number, Set<string>>();
    for (const doc of syntaxDocs) {
      const t = TERMS[doc];
      const stems = new Set<string>(stemmedSeq(t.term));
      for (const a of t.aka) {
        const aSeq = stemmedSeq(a);
        if (!syntaxAliasGuard(a, aSeq.length)) {
          for (const st of aSeq) stems.add(st);
        }
      }
      nonSyntaxIdentityStems.set(doc, stems);
    }
    cachedPhraseLookup = { byFirstTok, rawGuardPhrases, nonSyntaxIdentityStems };
  }
  return cachedPhraseLookup;
}

function getDocAcronymGuards(): Map<number, Map<string, PhraseEntry>> {
  if (!cachedDocAcronymGuards) {
    cachedDocAcronymGuards = new Map();
    for (const p of getPhrases()) {
      if (!p.acronymRe || p.seq.length !== 1) continue;
      let byTok = cachedDocAcronymGuards.get(p.doc);
      if (!byTok) {
        byTok = new Map();
        cachedDocAcronymGuards.set(p.doc, byTok);
      }
      const key = p.seq[0];
      const prev = byTok.get(key);
      if (
        !prev ||
        (!prev.contextCueRe && p.contextCueRe) ||
        (Boolean(prev.contextCueRe) === Boolean(p.contextCueRe) && p.acronymRe.source.length > (prev.acronymRe?.source.length ?? 0))
      ) {
        byTok.set(key, p);
      }
    }
  }
  return cachedDocAcronymGuards;
}

function uniqueContentStems(txt: string): string[] {
  return [...new Set(wordTokens(txt).filter((w) => !STOPWORDS.has(w) && !/^\d+$/.test(w)).map(stem))];
}

function getDocIdentityStems() {
  if (!cachedDocIdentityStems) {
    const titleStems: string[][] = [];
    const multiTokenAkaStems: string[][][] = [];
    const allIdentityStems: Set<string>[] = [];
    for (let i = 0; i < TERMS.length; i++) {
      const t = TERMS[i];
      const ts = uniqueContentStems(t.term);
      const idSet = new Set<string>(ts);
      const akas: string[][] = [];
      for (const a of t.aka) {
        if (syntaxAliasGuard(a, stemmedSeq(a).length)) continue;
        const as = uniqueContentStems(a);
        for (const st of as) idSet.add(st);
        if (as.length >= 2) akas.push(as);
      }
      titleStems.push(ts);
      multiTokenAkaStems.push(akas);
      allIdentityStems.push(idSet);
    }
    cachedDocIdentityStems = { titleStems, multiTokenAkaStems, allIdentityStems };
  }
  return cachedDocIdentityStems;
}

function getSameDomainCompanions(): number[][] {
  if (!cachedSameDomainCompanions) {
    const sets = Array.from({ length: TERMS.length }, () => new Set<number>());
    for (let i = 0; i < TERMS.length; i++) {
      const t = TERMS[i];
      for (const compSlug of t.companionTerms) {
        const j = termIndex(compSlug);
        if (j >= 0 && TERMS[j].domain === t.domain) {
          sets[i].add(j);
          sets[j].add(i);
        }
      }
    }
    cachedSameDomainCompanions = sets.map((s) => [...s]);
  }
  return cachedSameDomainCompanions;
}

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

// ───────────────────────────── Search (UI + API + MCP) ─────────────────────────────

export interface SearchHit {
  term: LexiconTerm;
  score: number;
  matchReason: string;
}

export interface SearchOpts {
  domain?: DomainSlug;
  voiceId?: VoiceId;
  limit?: number;
  offset?: number;
}

function filterFor(opts: SearchOpts) {
  if (!opts.domain && !opts.voiceId) return undefined;
  return (doc: number) => (!opts.domain || TERMS[doc].domain === opts.domain) && (!opts.voiceId || TERMS[doc].voiceLineage.voiceId === opts.voiceId);
}

/** All matches for a query, ranked (BM25F + exact/phrase boosts + symptom map), before pagination. */
export function searchAll(query: string, opts: SearchOpts = {}): SearchHit[] {
  const filter = filterFor(opts);
  // Truly empty query → whole (filtered) catalog; a non-empty query with no searchable characters → no hits.
  if (!query.trim()) return TERMS.filter((_, i) => !filter || filter(i)).map((term) => ({ term, score: 0, matchReason: 'catalog order' }));
  return searchIndex(getSearchIndex(), query, { filter, names: getNames() }).map((h) => ({ term: TERMS[h.doc], score: h.score, matchReason: matchReason(h) }));
}

/** Ranked search with optional domain / voice filter and offset + limit pagination. */
export function searchTerms(query: string, opts: SearchOpts = {}): SearchHit[] {
  const all = searchAll(query, opts);
  const offset = Math.max(0, opts.offset ?? 0);
  return all.slice(offset, opts.limit === undefined ? undefined : offset + opts.limit);
}

/** Paginated search page with totals (search_terms, /api/terms.json). */
export function searchPage(query: string, opts: SearchOpts & { limit: number; offset: number }) {
  const all = searchAll(query, opts);
  const hits = all.slice(opts.offset, opts.offset + opts.limit);
  return { hits, totalMatches: all.length, hasMore: opts.offset + hits.length < all.length };
}

// ───────────────────────────── Slug suggestions ─────────────────────────────

/** Top-n closest canonical slugs for a misspelled slug: edit distance, then BM25 overlap. */
export function closestSlugs(input: string, n = 3): string[] {
  const s = input.trim().toLowerCase();
  const searchRank = new Map(searchAll(s.replace(/-/g, ' ')).map((h, i) => [h.term.slug, i]));
  return TERMS.map((t) => {
    const d = levenshtein(s, t.slug) / Math.max(s.length, t.slug.length);
    const r = searchRank.has(t.slug) ? (searchRank.get(t.slug) as number) * 0.02 : 1;
    return { slug: t.slug, score: Math.min(d, 0.6 + r) };
  })
    .sort((a, b) => a.score - b.score || a.slug.localeCompare(b.slug))
    .slice(0, n)
    .map((x) => x.slug);
}

// ───────────────────────────── API shapes ─────────────────────────────

export function termUrl(slug: string, origin?: string): string {
  return originUrls(origin).term(slug);
}

export function termSummary(t: LexiconTerm, origin?: string) {
  return {
    slug: t.slug,
    term: t.term,
    domain: t.domain,
    short: t.short,
    primaryVoice: t.voiceLineage.primaryVoice,
    archetype: t.demoConfig.archetype,
    url: termUrl(t.slug, origin),
  };
}

export function termToApi(t: LexiconTerm, origin?: string) {
  return {
    slug: t.slug,
    term: t.term,
    aka: t.aka,
    domain: t.domain,
    domainName: getDomain(t.domain)?.name ?? t.domain,
    short: t.short,
    definition: t.definition,
    voiceLineage: t.voiceLineage,
    implementationNotes: t.implementationNotes,
    typicalValues: t.typicalValues,
    antiPatterns: t.antiPatterns,
    relatedTerms: t.relatedTerms,
    triggerPhrases: t.triggerPhrases,
    companionTerms: t.companionTerms,
    demo: { archetype: t.demoConfig.archetype, label: ARCHETYPE_LABELS[t.demoConfig.archetype], caption: t.demoConfig.caption },
    url: termUrl(t.slug, origin),
    json: originUrls(origin).termJson(t.slug),
  };
}

/**
 * Full single-term record for GET /api/terms/<slug>.json: the list/MCP shape plus the complete
 * demo config and the resolved prompt rule/avoid clauses — everything the browser needs to render
 * the Live Studio drawer and the Prompt Builder without the monolithic catalog.
 */
export function termToFullApi(t: LexiconTerm, origin?: string) {
  return { ...termToApi(t, origin), demoConfig: t.demoConfig, promptRule: promptRule(t), promptAvoid: promptAvoid(t) };
}

export function canonicalVoices(d: Domain) {
  return d.canonicalVoices.map((id) => ({ id, label: getVoice(id)?.label ?? id }));
}

export function domainsToApi(origin?: string) {
  const u = originUrls(origin);
  return DOMAINS.map((d) => {
    const terms = termsInDomain(d.id);
    return {
      id: d.id,
      name: d.name,
      slug: d.slug,
      accent: d.accent,
      tint: d.tint,
      description: d.description,
      discipline: d.discipline,
      spotlight: d.spotlight,
      termCount: terms.length,
      canonicalVoices: canonicalVoices(d),
      sampleTerms: terms.slice(0, 3).map((t) => t.slug),
      url: `${u.origin}/domains/${d.id}`,
      json: `${u.termsJson}?domain=${d.id}`,
    };
  });
}

/** Compact one-line-per-term plain text for low-token agent ingestion. */
export function termsAsText(terms: readonly LexiconTerm[], origin?: string): string {
  const head = `# ${BRAND.name} — ${terms.length} terms · ${originUrls(origin).origin} · fields: slug | term | domain | rule | avoid`;
  return [head, ...terms.map((t) => `${t.slug} | ${t.term} | ${t.domain} | ${promptRule(t)} | Avoid: ${promptAvoid(t)}`)].join('\n') + '\n';
}

// ───────────────────────────── reframe_request ─────────────────────────────

export interface ReframedTerm {
  slug: string;
  term: string;
  domain: DomainSlug;
  primaryVoice: string;
  score: number;
  matched: string[];
  whyItMatters: string;
  implementationNote: string;
  antiPatternsToAvoid: string[];
  url: string;
}

export interface ReframeResult {
  request: string;
  detectedDomains: DomainSlug[];
  recommendedTerms: ReframedTerm[];
  reframedPromptScaffold: string;
  engine: string;
}

export interface ReframeOptions {
  maxTerms?: number;
  origin?: string;
  /**
   * Optional 1-8 short technical mechanism or failure-mode hypotheses inferred by a calling
   * agent from the user's request and schema/context. Bridges zero-jargon metaphors at $0 server cost.
   */
  concepts?: readonly string[];
  /**
   * Whether to pad uncorroborated `companionTerms` onto primary hits. Defaults to `true` for
   * request-only calls (or when no supplied concept resolves to a non-excluded catalog term) and
   * `false` when at least one active concept slot survives filtering.
   */
  includeCompanions?: boolean;
}

const W_TRIGGER = 4;
const W_AKA = 3;
const W_SYNONYM = 5;
const W_BM25 = 1;
const W_COMPANION = 1.5;
const W_CONCEPT = 8;
export const MAX_CONCEPTS = 8;
export const MIN_CONCEPT_CHARS = 2;
export const MAX_CONCEPT_CHARS = 160;
/** Each extra pick from an already-represented domain keeps this share of its score. */
const DOMAIN_DIVERSITY = 0.8;

/** Split comma-, semicolon-, or newline-delimited concept text into trimmed non-empty strings. */
export function splitConceptString(raw: string): string[] {
  return raw
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Validate an external list of concept strings (HTTP / MCP prompt), returning null on violation. */
export function validateConceptList(items: readonly unknown[]): string[] | null {
  if (items.length > MAX_CONCEPTS) return null;
  const out: string[] = [];
  for (const item of items) {
    if (typeof item !== 'string') return null;
    if (item.trim().length < MIN_CONCEPT_CHARS || item.length > MAX_CONCEPT_CHARS) return null;
    out.push(item);
  }
  return out;
}

/** Parse an optional `"true"` / `"false"` query or prompt parameter; returns `undefined` when omitted/blank and `null` when invalid. */
export function parseOptionalBooleanString(raw: string | null | undefined): boolean | undefined | null {
  if (raw === null || raw === undefined) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  return null;
}

/**
 * Everyday English or cross-domain single-word stems that appear in legacy triggerPhrases (e.g.
 * "reporting", "totals", "range", "model", "history", "experiment", "mobile", "postgres", "delta").
 * On their own they misfire on unrelated prompts; they never solo-qualify a term and only
 * corroborate a term that already has strong multi-token domain evidence.
 */
const GENERIC_SINGLE_WORD_TRIGGERS = new Set(
  [
    'yesterday',
    'late',
    'plan',
    'planning',
    'safe',
    'safety',
    'step',
    'steps',
    'cost',
    'fresh',
    'visit',
    'visits',
    'history',
    'historical',
    'budget',
    'purchase',
    'cart',
    'tv',
    'alert',
    'alerting',
    'job',
    'loop',
    'stuck',
    'events',
    'payments',
    'cancel',
    'cancels',
    'upgrade',
    'downgrade',
    'model',
    'report',
    'reporting',
    'metric',
    'metrics',
    'revenue',
    'feature',
    'features',
    'total',
    'totals',
    'log',
    'logs',
    'score',
    'scoring',
    'estimate',
    'latency',
    'memory',
    'quality',
    'action',
    'actions',
    'delete',
    'deletes',
    'contract',
    'judge',
    'demand',
    'experiment',
    'security',
    'evaluate',
    'evaluation',
    'channel',
    'channels',
    'sum',
    'accuracy',
    'merge',
    'validation',
    'monitor',
    'monitoring',
    'predict',
    'prediction',
    'scan',
    'define',
    'definition',
    'performance',
    'range',
    'snapshot',
    'parameter',
    'parameters',
    'mobile',
    'append',
    'inventory',
    'optimize',
    'permission',
    'permissions',
    'postgres',
    'integration',
    'integrations',
    'delta',
    'precision',
    'checkout',
    'train',
    'training',
    'tool',
    'tools',
    'dashboard',
    'dashboards',
    'join',
    'joining',
    'retry',
    'retries',
    'distinct',
    'blended',
    'segment',
    'segments',
    'position',
    'positioning',
    'prompt',
    'desktop',
    'mysql',
    'vip',
    'grade',
    'grading',
    'reload',
    'offline',
    'reliable',
    'reliability',
    'producer',
    'projection',
    'projections',
    'expansion',
    'polling',
    'subscription',
    'webhook',
    'webhooks',
    'session',
    'sessions',
    'streaming',
    'scheduler',
    'threshold',
    'tokens',
    'duplicates',
    'upstream',
    'pipeline',
    'cron',
    'recall',
    'onboarding',
    'engagement',
    'assistant',
    'runaway',
    'inflated',
    'block',
    'blocking',
    'window',
    'windows',
    'package',
    'packages',
    'packaging',
  ].map(stem),
);

/**
 * Everyday English 2-3 word idioms in legacy triggerPhrases or aliases that appear in casual or unrelated
 * prose ("come back", "up to date", "customers who", "as of", "too slow", "at risk", "read only",
 * "one row per", "active customers"). Treated like generic triggers so they cannot solo-inject off-domain terms.
 */
const GENERIC_MULTI_WORD_TRIGGERS = new Set(
  [
    'as of',
    'customers who',
    'come back',
    'up to date',
    'too slow',
    'at risk',
    'read only',
    'one row per',
    'active customers',
    'active customer',
    'active users',
    'active user',
  ].map((p) => stemmedSeq(p).join(' ')),
);

/**
 * Scope-exclusion filter for fuzzy BM25F breakout and generic-trigger corroboration only.
 * Curated exact phrases, aliases, and symptom synonyms stay intact on the full request (matching
 * baseline behavior so bug reports naming a missing safeguard never regress), while fuzzy BM25F
 * breakout and generic corroboration ignore clauses that explicitly declare something absent,
 * out of scope, or rejected via a leading/directive contrast.
 */
const EXPLICIT_OUT_OF_SCOPE_RE =
  /(?:(?:^|,\s*)not\s+(?:building|needing|forecasting|modeling)\b|\b(?:(?:we|i|this|project|app|system|scope)(?:\s+(?:are|am|is)|['’](?:re|m|s))?\s+(?:not|aren['’]?t|isn['’]?t)\s+(?:building|needing|forecasting|modeling)\b|no\s+need\s+for\b|(?:we|i|you)\s+don['’]?t\s+need\b|doesn['’]?t\s+need\b|out\s+of\s+scope\b|not\s+interested\s+in\b))/i;
const ANAPHORIC_OUT_OF_SCOPE_RE = /\b(?:it|that|this)(?:\s+is|['’]s)\s+out\s+of\s+scope\b/i;
const DIRECT_ANAPHORIC_CLAUSE_RE =
  /^\s*(?:,\s*)?(?:(?:and|but|while|whereas|however|because|since|as|so)\s+)?(?:it|that|this)(?:\s+is|['’]s)\s+out\s+of\s+scope\b/i;
const COORD_CONJ_SRC = '(?:and|but|while|whereas|also)';
const PROHIBITION_MODAL_NEG_SRC =
  "(?:do\\s+not|don['’]?t|never|must\\s+not|mustn['’]?t|should\\s+not|shouldn['’]?t|will\\s+not|won['’]?t|cannot|can['’]?t)";
const DIRECTIVE_ACTOR_SRC = "(?:(?:we|i|you)(?:\\s+(?:will|should|must|can|could|would)|['’](?:ll|d))?|let['’]s|please)";
/** Canonical base-infinitive directive verbs shared across prohibition, contrast, wrap-folding, and clause-boundary primitives. */
const DIRECTIVE_BASE_VERBS_SRC =
  '(?:use|build|implement|add|include|apply|introduce|enable|run|rely\\s+on|create|write|design|prefer|choose|switch|migrate|keep|enforce|require|handle|support|make|preserve|route|emit|focus(?:\\s+on)?|stick(?:\\s+(?:to|with))?|go\\s+with)';
const DIRECTIVE_PROHIBITION_RE = new RegExp(
  `^(?:${COORD_CONJ_SRC}\\s+)?(?:please\\s+)?(?:(?:(?:we|i|you)\\s+)?${PROHIBITION_MODAL_NEG_SRC}\\s+${DIRECTIVE_BASE_VERBS_SRC}\\b|avoid\\s+using\\b)`,
  'i',
);
const FIRST_PERSON_SIMPLE_PRESENT_NEG_RE = new RegExp(
  `^(?:${COORD_CONJ_SRC}\\s+)?(?:we|i)\\s+(?:do\\s+not|don['’]?t)\\s+`,
  'i',
);
const LOCAL_CONSEQUENCE_IN_CLAUSE_RE =
  /(?:,\s*so\s+(?!far\b)|\bso\s+that\b|\b(?:causing|causes?|resulting\s+in|leading\s+to)\b)/i;
const IMMEDIATE_SO_CLAUSE_RE = /^\s*(?:,\s*)?\bso\s+(?!far\b)/i;
const DIRECTIVE_SO_TAIL_RE = new RegExp(
  `\\bso\\s+(?:(?:please|let['’]s)\\s+(?:${DIRECTIVE_BASE_VERBS_SRC}|want)\\b|${DIRECTIVE_BASE_VERBS_SRC}\\b|you(?:\\s+(?:will|should|must|can|could)|['’]ll)?\\s+(?:${DIRECTIVE_BASE_VERBS_SRC}|want)\\b|(?:we|i)(?:\\s+(?:will|should|must)|['’]ll)\\s+(?:${DIRECTIVE_BASE_VERBS_SRC}|want)\\b)`,
  'i',
);
const HEAD_PROHIBITION_RE = new RegExp(
  `^(?:${COORD_CONJ_SRC}\\s+)?(?:please\\s+)?(?:(?:(?:we|i|you)\\s+)?${PROHIBITION_MODAL_NEG_SRC}|avoid|forbid|prohibit)\\b`,
  'i',
);
const TRAILING_DIRECTIVE_NOT_RAW_RE = /^(?:\s*,\s*(?:(?:and|or)\s+)?|\b(?:and|or)\s+)not\b/i;
const TRAILING_NOT_EXEMPT_RE =
  /^not\s+(?:using\b|only\b|every\b|all\b|always\b|each\b|any\b|many\b|most\b|enough\b|yet\b|just\b|necessarily\b|a\s+single\b|(?:more|less|fewer)\s+than\b|at\s+(?:all|least|most)\b|over\b|under\b|exceeding\b)/i;
const DIRECTIVE_NEGATION_HINT_RE = new RegExp(`\\b(?:${PROHIBITION_MODAL_NEG_SRC}|avoid\\s+using|not)\\b`, 'i');
const EXCLUDED_BOILERPLATE_RE = new RegExp(
  `\\b(?:out\\s+of\\s+scope|no\\s+need\\s+for|not\\s+interested\\s+in|avoid\\s+using|${PROHIBITION_MODAL_NEG_SRC}\\s+${DIRECTIVE_BASE_VERBS_SRC}|(?:are|am|is|aren['’]?t|isn['’]?t)\\s+(?:not\\s+)?(?:building|needing|forecasting|modeling))\\b`,
  'gi',
);
const EXISTENTIAL_NO_RE = /\bthere(?:\s+(?:is|are|was|were)|['’]s)\s+no\b/i;
const BREAKOUT_SCOPE_EXCLUSION = new RegExp(`(?:${EXISTENTIAL_NO_RE.source}|${EXPLICIT_OUT_OF_SCOPE_RE.source})`, 'i');
const EXISTENTIAL_CAUSAL_RE = /\b(?:so(?!\s+far\b)|because|causing|causes?|resulting\s+in|leading\s+to)\b/i;
const PROHIBITION_RATIONALE_SPLIT = /,?\s+\b(?:because|since)\b\s+/i;
const ASSUMPTION_VIOLATION_RATIONALE_RE =
  /\b(?:(?:do\s+not|don['’]?t|does\s+not|doesn['’]?t|did\s+not|didn['’]?t|cannot|can['’]?t|will\s+not|won['’]?t)\s+(?:hold|apply|identify)\b|(?:assumptions?|identif\w+|restrictions?|instruments?|trends?)\b(?![^,;.!?]*\b(?:pass(?:ed|es)?|hold(?:s)?|held|met|valid)\b)(?:(?!\band\s+(?:the|our|a|an)\b)[^;.!?])*\b(?:fail(?:s|ed|ing)?|break(?:s|ing)?|broken|weak|invalid|violat\w+|unmet|diverg\w+)\b|violat(?:e|es|ed|ing|ion)\b|unmet\b|diverg(?:e|es|ed|ing)\b)/i;
const INHERITED_NOR_PART_RE = /^(?:(?:and|or)\s+)?(?:neither|nor)\b/i;
const CONCEPT_NEGATED_PREFIX_RE = /^(?:(?:and|or)\s+)?(?:no|not|never|neither|nor|without)\b/i;
const AFFIRMATIVE_AND_TAIL_RE = new RegExp(
  `\\s+\\band\\b\\s+(?!(?:no|not|never|neither|nor)\\b)(?=(?:${DIRECTIVE_BASE_VERBS_SRC}|fix|we|i)\\b|\\S+(?:\\s+\\S+){4,})`,
  'i',
);
const SUBCLAUSE_RESCUE_SPLIT =
  /(?:\s+\b(?:but|while|however|whereas)\b\s+|,?\s+\bbecause\b\s+(?=.*\b(?:out\s+of\s+scope|no\s+need\s+for|don['’]?t\s+need|doesn['’]?t\s+need|not\s+(?:building|needing|forecasting|modeling|interested\s+in))\b))/i;
const DIRECTIVE_COMMA_OUT_OF_SCOPE_SPLIT =
  /,(?=\s+(?!(?:including|such\s+as|like|e\.g\.|i\.e\.|especially|namely|or|nor)\b)[^,]*\b(?:out\s+of\s+scope|no\s+need\s+for|don['’]?t\s+need|doesn['’]?t\s+need|not\s+(?:building|needing|forecasting|modeling|interested\s+in))\b)/i;
const DIRECTIVE_CONTRAST_RE = new RegExp(
  `(?:^(?:(?:and|but|then|so|or)\\s+)?|\\b(?:${DIRECTIVE_ACTOR_SRC}|should|must|could\\s+you|can\\s+you|would\\s+you)\\s+)(?:${DIRECTIVE_BASE_VERBS_SRC}|want)\\b`,
  'i',
);
const ANCHORED_NEW_DIRECTIVE_RE = new RegExp(
  `^(?:(?:and|but|then|so|or)\\s+)?(?:(?:${DIRECTIVE_ACTOR_SRC}|should|must|could\\s+you|can\\s+you|would\\s+you)\\s+)?(?:${DIRECTIVE_BASE_VERBS_SRC}|want)\\b`,
  'i',
);
const QUESTION_DIAGNOSTIC_RE = /^\s*(?:why|how\s+come)\b/i;

/**
 * Partition request clauses into:
 * - `curatedText`: direct affirmed clauses eligible for curated phrases/aliases/synonyms (excludes explicit out-of-scope
 *   declarations, imperative/modal build prohibitions, and leading/directive contrasts).
 * - `breakoutText`: direct affirmed clauses eligible for fuzzy BM25F breakout and generic triggers (excludes bare existential "There is no X").
 * - `rationaleClauses`: `because`/`since` explanations detached from prohibitions/contrasts (eligible to score non-excluded docs, never to override `excludedDocs`).
 * - `excludedClauses`: individual clauses explicitly declared out of scope, prohibited via build verbs, or rejected by leading/directive contrast.
 */
function partitionRequestPolarity(request: string): {
  curatedText: string;
  breakoutText: string;
  rationaleClauses: string[];
  excludedClauses: string[];
} {
  if (!BREAKOUT_SCOPE_EXCLUSION.test(request) && !CONTRAST_SPLIT.test(request) && !DIRECTIVE_NEGATION_HINT_RE.test(request)) {
    return { curatedText: request, breakoutText: request, rationaleClauses: [], excludedClauses: [] };
  }
  const clauses = splitClauses(request);
  const questionSentences = new Set<number>();
  let seenSentence = -1;
  for (const c of clauses) {
    if (c.sentenceIdx !== seenSentence) {
      seenSentence = c.sentenceIdx;
      if (QUESTION_DIAGNOSTIC_RE.test(c.lower)) questionSentences.add(c.sentenceIdx);
    }
  }
  const curatedKept: string[] = [];
  const breakoutKept: string[] = [];
  const rationaleKept: string[] = [];
  const excluded: string[] = [];
  const directiveSentences = new Set<number>();
  let prevBreakoutExcludedSentence = -1;
  let prevExplicitOutSentence = -1;
  let activeRationaleSentence = -1;
  const hasImmediateNonDirectiveConsequence = (lowerPart: string, nextClauseRaw?: string) => {
    if (LOCAL_CONSEQUENCE_IN_CLAUSE_RE.test(lowerPart)) return !DIRECTIVE_SO_TAIL_RE.test(lowerPart);
    if (nextClauseRaw && IMMEDIATE_SO_CLAUSE_RE.test(nextClauseRaw)) return !DIRECTIVE_SO_TAIL_RE.test(nextClauseRaw);
    return false;
  };
  const isProhibitedPart = (lowerPart: string, nextClauseRaw?: string) =>
    DIRECTIVE_PROHIBITION_RE.test(lowerPart) &&
    !(FIRST_PERSON_SIMPLE_PRESENT_NEG_RE.test(lowerPart) && hasImmediateNonDirectiveConsequence(lowerPart, nextClauseRaw));
  const normalizeNotBody = (lowerPart: string) => lowerPart.replace(/^(?:(?:and|or)\s+)?/, '');
  const isValidNotContrastBody = (notBody: string) =>
    /^not\s+\S/i.test(notBody) &&
    !TRAILING_NOT_EXEMPT_RE.test(notBody) &&
    !EXISTENTIAL_CAUSAL_RE.test(notBody) &&
    !PROBLEM_FRAME.test(notBody);
  const isTrailingNotContrast = (rawPart: string, lowerPart: string) => {
    if (!TRAILING_DIRECTIVE_NOT_RAW_RE.test(rawPart)) return false;
    const headLower = lowerPart.split(PROHIBITION_RATIONALE_SPLIT)[0]?.trim() ?? lowerPart;
    return isValidNotContrastBody(normalizeNotBody(headLower));
  };
  const pushRationaleTail = (rawTail: string, nextClauseRaw?: string) => {
    const rParts = rawTail.split(SUBCLAUSE_RESCUE_SPLIT);
    rParts.forEach((rp, rIdx) => {
      const trimmed = rp.trim();
      if (!trimmed) return;
      const lower = trimmed.toLowerCase().replace(/^[,;\s]+/, '');
      const nextSub = rParts[rIdx + 1]?.trim();
      const effectiveNext = nextSub ?? nextClauseRaw;
      const hasLocalAnaphoricOut =
        ANAPHORIC_OUT_OF_SCOPE_RE.test(lower) || Boolean(effectiveNext && DIRECT_ANAPHORIC_CLAUSE_RE.test(effectiveNext));
      if (
        EXPLICIT_OUT_OF_SCOPE_RE.test(lower) ||
        isProhibitedPart(lower, effectiveNext) ||
        (hasLocalAnaphoricOut && EXISTENTIAL_NO_RE.test(lower))
      ) {
        excluded.push(trimmed);
      } else {
        rationaleKept.push(trimmed);
      }
    });
  };

  for (let i = 0; i < clauses.length; i++) {
    const c = clauses[i];
    const prevSameSentence = i > 0 && clauses[i - 1].sentenceIdx === c.sentenceIdx ? clauses[i - 1] : undefined;
    const nextSameSentence = i + 1 < clauses.length && clauses[i + 1].sentenceIdx === c.sentenceIdx ? clauses[i + 1] : undefined;
    const isSentenceStart = !prevSameSentence;
    if (isSentenceStart) activeRationaleSentence = -1;
    const isQuestionSentence = questionSentences.has(c.sentenceIdx);
    if (c.negatedByContrast) {
      const isLeadingContrast = isSentenceStart;
      const isDirectiveContrast = Boolean(
        prevSameSentence &&
          !isQuestionSentence &&
          (directiveSentences.has(c.sentenceIdx) || DIRECTIVE_CONTRAST_RE.test(prevSameSentence.lower.trim())),
      );
      if (isLeadingContrast || isDirectiveContrast) {
        excluded.push(c.raw);
        continue;
      }
    }
    const cleanLower = c.lower.replace(/^[,;\s]+/, '');
    if (prevBreakoutExcludedSentence === c.sentenceIdx && INHERITED_NOR_PART_RE.test(cleanLower)) {
      if (prevExplicitOutSentence === c.sentenceIdx) excluded.push(c.raw);
      else curatedKept.push(c.raw);
      continue;
    }
    if (
      !isSentenceStart &&
      !isQuestionSentence &&
      !c.precededByProhibition &&
      directiveSentences.has(c.sentenceIdx) &&
      isTrailingNotContrast(c.raw, cleanLower)
    ) {
      prevBreakoutExcludedSentence = c.sentenceIdx;
      prevExplicitOutSentence = c.sentenceIdx;
      const rationaleParts = c.raw.split(PROHIBITION_RATIONALE_SPLIT);
      const contrastHead = rationaleParts[0];
      const rationaleTails = rationaleParts.slice(1);
      const parts = contrastHead.split(SUBCLAUSE_RESCUE_SPLIT);
      if (parts.length > 1) {
        parts.forEach((part, pIdx) => {
          const trimmed = part.trim();
          const lower = trimmed.toLowerCase().replace(/^[,;\s]+/, '');
          if (!trimmed) return;
          const nextSub = parts[pIdx + 1]?.trim() ?? (rationaleTails.length === 0 ? nextSameSentence?.raw : undefined);
          if (pIdx === 0 || isTrailingNotContrast(trimmed, lower) || BREAKOUT_SCOPE_EXCLUSION.test(lower) || isProhibitedPart(lower, nextSub)) {
            excluded.push(trimmed);
          } else {
            curatedKept.push(trimmed);
            breakoutKept.push(trimmed);
          }
        });
      } else {
        excluded.push(contrastHead.trim());
      }
      if (rationaleTails.length > 0) {
        activeRationaleSentence = c.sentenceIdx;
        for (const rt of rationaleTails) {
          pushRationaleTail(rt, nextSameSentence?.raw);
        }
      }
      continue;
    }

    const hasDirectProhibition = !isQuestionSentence && isProhibitedPart(cleanLower, nextSameSentence?.raw);
    const isAffirmativeDirective =
      !isQuestionSentence && !HEAD_PROHIBITION_RE.test(cleanLower) && DIRECTIVE_CONTRAST_RE.test(cleanLower);
    if (!BREAKOUT_SCOPE_EXCLUSION.test(c.lower) && !hasDirectProhibition) {
      prevBreakoutExcludedSentence = -1;
      prevExplicitOutSentence = -1;
      if (isAffirmativeDirective) {
        activeRationaleSentence = -1;
        directiveSentences.add(c.sentenceIdx);
      } else if (activeRationaleSentence === c.sentenceIdx) {
        pushRationaleTail(c.raw, nextSameSentence?.raw);
        continue;
      }
      curatedKept.push(c.raw);
      breakoutKept.push(c.raw);
      continue;
    }
    const nextClauseIsDirectAnaphoricOut = Boolean(nextSameSentence && DIRECT_ANAPHORIC_CLAUSE_RE.test(nextSameSentence.raw));
    const clauseHasLocalAnaphoricOut = ANAPHORIC_OUT_OF_SCOPE_RE.test(c.lower) || nextClauseIsDirectAnaphoricOut;
    const clauseExplicitOut =
      hasDirectProhibition ||
      EXPLICIT_OUT_OF_SCOPE_RE.test(c.lower) ||
      (clauseHasLocalAnaphoricOut && EXISTENTIAL_NO_RE.test(c.lower));
    // Existential "there is no X so Y" / "because ..." without explicit out-of-scope language reports a bug, not an exclusion.
    if (!clauseExplicitOut && EXISTENTIAL_NO_RE.test(c.lower) && EXISTENTIAL_CAUSAL_RE.test(c.lower)) {
      prevBreakoutExcludedSentence = -1;
      prevExplicitOutSentence = -1;
      if (activeRationaleSentence === c.sentenceIdx) {
        pushRationaleTail(c.raw, nextSameSentence?.raw);
      } else {
        curatedKept.push(c.raw);
        breakoutKept.push(c.raw);
      }
      continue;
    }
    prevBreakoutExcludedSentence = c.sentenceIdx;

    if (hasDirectProhibition && PROHIBITION_RATIONALE_SPLIT.test(c.raw) && !EXPLICIT_OUT_OF_SCOPE_RE.test(c.lower)) {
      const rationaleParts = c.raw.split(PROHIBITION_RATIONALE_SPLIT);
      const prohibHead = rationaleParts[0]?.trim();
      if (prohibHead) {
        prevExplicitOutSentence = c.sentenceIdx;
        excluded.push(prohibHead);
      }
      activeRationaleSentence = c.sentenceIdx;
      for (const rt of rationaleParts.slice(1)) {
        pushRationaleTail(rt, nextSameSentence?.raw);
      }
      continue;
    }

    let parts = EXISTENTIAL_NO_RE.test(c.lower)
      ? c.raw.split(SUBCLAUSE_RESCUE_SPLIT).flatMap((p) => p.split(AFFIRMATIVE_AND_TAIL_RE))
      : c.raw.split(SUBCLAUSE_RESCUE_SPLIT);
    if (isAffirmativeDirective) {
      parts = parts.flatMap((p) => p.split(DIRECTIVE_COMMA_OUT_OF_SCOPE_SPLIT));
    }
    if (parts.length > 1) {
      let prevPartExplicitOut = prevExplicitOutSentence === c.sentenceIdx;
      for (let pIdx = 0; pIdx < parts.length; pIdx++) {
        const trimmed = parts[pIdx].trim();
        const lower = trimmed.toLowerCase().replace(/^[,;\s]+/, '');
        if (!trimmed) continue;
        const nextPart = parts[pIdx + 1]?.trim();
        const effectiveNext = nextPart ?? nextSameSentence?.raw;
        const partHasLocalAnaphoricOut =
          ANAPHORIC_OUT_OF_SCOPE_RE.test(lower) || Boolean(effectiveNext && DIRECT_ANAPHORIC_CLAUSE_RE.test(effectiveNext));
        const partExplicitOut =
          EXPLICIT_OUT_OF_SCOPE_RE.test(lower) ||
          isProhibitedPart(lower, effectiveNext) ||
          (partHasLocalAnaphoricOut && EXISTENTIAL_NO_RE.test(lower));
        if (partExplicitOut || (prevPartExplicitOut && INHERITED_NOR_PART_RE.test(lower))) {
          prevPartExplicitOut = true;
          prevExplicitOutSentence = c.sentenceIdx;
          excluded.push(trimmed);
        } else if (EXISTENTIAL_NO_RE.test(lower)) {
          prevPartExplicitOut = false;
          if (activeRationaleSentence === c.sentenceIdx) {
            rationaleKept.push(trimmed);
          } else {
            curatedKept.push(trimmed);
            if (EXISTENTIAL_CAUSAL_RE.test(lower)) breakoutKept.push(trimmed);
          }
        } else {
          prevPartExplicitOut = false;
          if (!isQuestionSentence && !HEAD_PROHIBITION_RE.test(lower) && DIRECTIVE_CONTRAST_RE.test(lower)) {
            activeRationaleSentence = -1;
            directiveSentences.add(c.sentenceIdx);
          } else if (activeRationaleSentence === c.sentenceIdx) {
            rationaleKept.push(trimmed);
            continue;
          }
          curatedKept.push(trimmed);
          breakoutKept.push(trimmed);
        }
      }
    } else if (clauseExplicitOut) {
      prevExplicitOutSentence = c.sentenceIdx;
      excluded.push(c.raw);
    } else if (activeRationaleSentence === c.sentenceIdx) {
      rationaleKept.push(c.raw);
    } else {
      curatedKept.push(c.raw);
    }
  }
  return {
    curatedText: curatedKept.join('. '),
    breakoutText: breakoutKept.join('. '),
    rationaleClauses: rationaleKept,
    excludedClauses: excluded,
  };
}

function breakoutAffirmedText(request: string): string {
  return partitionRequestPolarity(request).breakoutText;
}

/** BM25F field bitmasks (fields order: term=0, aka=1, trigger=2, short=3, definition=4, anti=5, voice=6). */
const BM25_IDENTITY_FIELD_MASK = (1 << 0) | (1 << 1); // term | aka
const BM25_SIGNAL_FIELD_MASK = (1 << 2) | (1 << 3) | (1 << 5); // trigger | short | anti

/** Calibrated thresholds for peakiness-gated BM25F breakout and generic-trigger corroboration. */
const BREAKOUT_MIN_SCORE = 28; // clears off-domain accidental overlap (max observed ~19 on controls)
const BREAKOUT_MIN_TOKENS = 4; // requires multi-token semantic convergence, not 1-2 keyword collisions
const BREAKOUT_MIN_IDF = 17.5; // guards against high-frequency common-word plateaus
const BREAKOUT_RUNNER_UP_RATIO = 1.2; // rank-1 must peak >= 20% above rank-2 (or stand alone)
const BREAKOUT_FIFTH_RATIO = 1.45; // top-2 must peak >= 45% above the background pack (rank-5)
const GENERIC_CORROBORATE_MIN_SCORE = 16; // generic triggers only surface when strongly corroborated
const GENERIC_CORROBORATE_MIN_TOKENS = 3;
const MULTI_GENERIC_MIN_SCORE = 8; // >= 2 distinct generic triggers on the same term self-corroborate (e.g. retry + duplicates -> idempotency)
const MULTI_GENERIC_MIN_TOKENS = 2;

/**
 * Deterministic request → vocabulary mapping. Scores every term with curated trigger phrases
 * (×4), aliases (×3) and the symptom map (×5), adds BM25F relevance over the precompiled index
 * (with peakiness-gated BM25F breakout for natural symptom prompts that share no exact trigger
 * substring), boosts companions of the top hits, then picks `maxTerms` greedily with per-domain
 * decay so a cross-domain request gets cross-domain terms. Ties break on catalog order.
 */
export function reframeRequest(request: string, opts: ReframeOptions = {}): ReframeResult {
  const maxTerms = Math.min(12, Math.max(3, Math.floor(opts.maxTerms ?? 6)));
  // Group up to MAX_CONCEPTS raw concept entries into case-insensitive slots while keeping distinct spellings (e.g. ["iv", "IV"])
  // within a slot so case-sensitive acronym guards see uppercase variants regardless of input order.
  const conceptSlots = new Map<string, string[]>();
  let seenRawConcepts = 0;
  for (const raw of opts.concepts ?? []) {
    if (seenRawConcepts >= MAX_CONCEPTS) break;
    seenRawConcepts++;
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim().slice(0, MAX_CONCEPT_CHARS).trim();
    if (trimmed.length < MIN_CONCEPT_CHARS) continue;
    const lowerKey = trimmed.toLowerCase();
    let variants = conceptSlots.get(lowerKey);
    if (!variants) {
      conceptSlots.set(lowerKey, (variants = []));
    }
    if (!variants.includes(trimmed)) variants.push(trimmed);
  }

  const idx = getSearchIndex();
  const phraseLookup = getPhraseLookup();
  const oovCache = new Map<string, string>();
  const resolveToken = (w: string) => {
    let hit = oovCache.get(w);
    if (hit === undefined) {
      hit = correctOovToken(idx, w) ?? stem(w);
      oovCache.set(w, hit);
    }
    return hit;
  };
  const buildBmTokens = (text: string) => {
    const pq = parseQuery(text);
    const seen = new Set<string>();
    const out: Array<{ tok: string; surface: string; weight: number; word: number }> = [];
    for (const w of pq.words) {
      const tok = resolveToken(w);
      if (seen.has(tok)) continue;
      seen.add(tok);
      out.push({ tok, surface: w, weight: 1, word: out.length });
    }
    return out;
  };
  /** Build BM25F scores with unguarded syntax-alias stems discounted before initialization, qualification, or ranking. */
  const buildSyntaxGuardedBm = (rawText: string, queryTokens: ReturnType<typeof buildBmTokens>) => {
    if (!queryTokens.length) return new Map<number, Bm25Acc>();
    const map = bm25f(idx, queryTokens);
    for (const [sDoc, sGuards] of getDocSyntaxGuards()) {
      if (!map.has(sDoc)) continue;
      const nonSyntaxStems = phraseLookup.nonSyntaxIdentityStems.get(sDoc);
      const needsDiscount = queryTokens.some(({ tok }) => {
        const sg = sGuards.get(tok);
        return Boolean(sg && !sg.test(rawText) && !nonSyntaxStems?.has(tok));
      });
      if (!needsDiscount) continue;
      const filtered = queryTokens.filter(({ tok }) => {
        const sg = sGuards.get(tok);
        return !(sg && !sg.test(rawText) && !nonSyntaxStems?.has(tok));
      });
      const rescored = filtered.length ? bm25f(idx, filtered, (d) => d === sDoc).get(sDoc) : undefined;
      if (rescored) map.set(sDoc, rescored);
      else map.delete(sDoc);
    }
    return map;
  };
  const collectCandidatePhrases = (tokenSeq: readonly string[]): PhraseEntry[] => {
    const out: PhraseEntry[] = [...phraseLookup.rawGuardPhrases];
    const seenFirst = new Set<string>();
    for (let i = 0; i < tokenSeq.length; i++) {
      const tok = tokenSeq[i];
      if (seenFirst.has(tok)) continue;
      seenFirst.add(tok);
      const bucket = phraseLookup.byFirstTok.get(tok);
      if (bucket) for (let j = 0; j < bucket.length; j++) out.push(bucket[j]);
    }
    return out;
  };
  /** Canonical phrase matcher shared across full request, affirmed/excluded clauses, and concepts. */
  const phraseMatches = (p: PhraseEntry, rawText: string, tokenSeq: readonly string[], cueText = rawText): boolean => {
    if (p.syntaxRe && !p.syntaxRe.test(rawText)) return false;
    if (p.acronymRe) return matchesAcronymGuard(rawText, p, cueText);
    if (p.syntaxRe) return true;
    return tokenSeq.length > 0 && containsPhrase(tokenSeq, p.seq);
  };

  const { curatedText, breakoutText, rationaleClauses, excludedClauses } = partitionRequestPolarity(request);
  const affirmedContext = [curatedText, ...rationaleClauses].filter(Boolean).join(' ');
  const seq = tokens(curatedText).map(resolveToken);
  const breakoutSeq = breakoutText === curatedText ? seq : tokens(breakoutText).map(resolveToken);
  const bmTokens = buildBmTokens(curatedText);
  const bm = buildSyntaxGuardedBm(curatedText, bmTokens);
  const breakoutTokens = breakoutText === curatedText ? bmTokens : buildBmTokens(breakoutText);
  const breakoutBm = breakoutText === curatedText ? bm : buildSyntaxGuardedBm(breakoutText, breakoutTokens);
  const syn = seq.length ? synonymHits(idx, seq) : new Map<number, string>();
  const scored = TERMS.map((t, i) => ({
    t,
    i,
    s: W_BM25 * (bm.get(i)?.score ?? 0),
    matched: [] as string[],
    genericStems: new Set<string>(),
    curatedHit: false,
    strongHit: false,
  }));
  if (seq.length || curatedText.trim()) {
    for (const p of collectCandidatePhrases(seq)) {
      if (p.isGeneric) {
        if (!breakoutText || !phraseMatches(p, breakoutText, breakoutSeq)) continue;
      } else if (!phraseMatches(p, curatedText, seq)) {
        continue;
      }
      const x = scored[p.doc];
      x.s += (p.kind === 0 ? (p.isGeneric ? W_TRIGGER * 0.5 : W_TRIGGER) : p.isGeneric ? W_AKA * 0.5 : W_AKA) * (p.seq.length > 1 ? 1.25 : 1);
      const label = p.kind === 0 ? p.phrase : p.phrase.toLowerCase();
      if (!x.matched.includes(label)) x.matched.push(label);
      if (p.isGeneric) {
        x.genericStems.add(p.seq.join(' '));
      } else {
        x.curatedHit = true;
        x.strongHit = true;
      }
    }
    for (const [doc, phrase] of syn) {
      scored[doc].s += W_SYNONYM;
      if (!scored[doc].matched.includes(phrase)) scored[doc].matched.push(phrase);
      scored[doc].curatedHit = true;
      scored[doc].strongHit = true;
    }
  }

  // Calibrated BM25F breakout on affirmed request text: runs before `concepts` so affirmed
  // qualification is settled before computing rejected-clause `excludedDocs`.
  if (breakoutTokens.length >= BREAKOUT_MIN_TOKENS && breakoutBm.size > 0) {
    const docAcronymGuards = getDocAcronymGuards();
    const top5: Array<{ doc: number; score: number }> = [];
    for (const [doc, v] of breakoutBm) {
      if (top5.length < 5 || v.score > top5[top5.length - 1].score || (v.score === top5[top5.length - 1].score && doc < top5[top5.length - 1].doc)) {
        top5.push({ doc, score: v.score });
        top5.sort((a, b) => b.score - a.score || a.doc - b.doc);
        if (top5.length > 5) top5.pop();
      }
    }
    const runnerUp = top5[1]?.score ?? 0;
    const fifth = top5[4]?.score ?? 0;
    for (let rank = 0; rank < Math.min(2, top5.length); rank++) {
      const { doc, score } = top5[rank];
      if (score < BREAKOUT_MIN_SCORE) break;
      const x = scored[doc];
      if (x.strongHit) continue;
      const v = breakoutBm.get(doc)!;
      if ((v.fieldMask & BM25_IDENTITY_FIELD_MASK) === 0 || (v.fieldMask & BM25_SIGNAL_FIELD_MASK) === 0) continue;
      if (bm25MatchedCount(v) < BREAKOUT_MIN_TOKENS) continue;
      const peaksOverPack =
        (rank === 0 && (runnerUp === 0 || score >= runnerUp * BREAKOUT_RUNNER_UP_RATIO)) ||
        (fifth > 0 && score >= fifth * BREAKOUT_FIFTH_RATIO);
      if (!peaksOverPack) continue;
      const selfGuards = docAcronymGuards.get(doc);
      let blockedSelfGuard = false;
      let validIdentityHits = 0;
      let idfSum = 0;
      const hitToks: Array<{ surface: string; idf: number }> = [];
      for (let i = 0; i < breakoutTokens.length; i++) {
        const bit = i < 30 ? 1 << i : 0;
        const hit = bit ? Boolean(v.wordMask & bit) : Boolean(v.extraWords?.has(i));
        if (!hit) continue;
        const { tok, surface } = breakoutTokens[i];
        const guard = selfGuards?.get(tok);
        if (guard && !matchesAcronymGuard(breakoutText, guard)) {
          blockedSelfGuard = true;
          break;
        }
        if (bit ? Boolean(v.identityWordMask & bit) : Boolean(v.extraIdentityWords?.has(i))) {
          validIdentityHits++;
        }
        const idf = Object.hasOwn(idx.idf, tok) ? idx.idf[tok] : 0;
        idfSum += idf;
        hitToks.push({ surface, idf });
      }
      if (blockedSelfGuard || validIdentityHits === 0 || hitToks.length < BREAKOUT_MIN_TOKENS || idfSum < BREAKOUT_MIN_IDF) continue;
      hitToks.sort((a, b) => b.idf - a.idf);
      x.strongHit = true;
      const label = hitToks.slice(0, 3).map((h) => h.surface).join(' + ');
      if (label && !x.matched.includes(label)) x.matched.push(label);
    }
  }

  // Compute document-level request exclusions once affirmed request scoring and breakout settle,
  // enforcing eligibility across concept slots, generic corroboration, and companion expansion.
  let excludedDocs: Set<number> | null = null;
  if (excludedClauses.length > 0) {
    const docAcronymGuards = getDocAcronymGuards();
    excludedDocs = new Set<number>();
    const affirmedQualifiedDocs = new Set<number>();
    for (let doc = 0; doc < TERMS.length; doc++) {
      if (scored[doc].strongHit) affirmedQualifiedDocs.add(doc);
    }

    for (const exClause of excludedClauses) {
      const exContextText = affirmedContext ? `${exClause} ${affirmedContext}` : exClause;
      const excludedSeq = tokens(exClause).map(resolveToken);
      for (const p of collectCandidatePhrases(excludedSeq)) {
        if (affirmedQualifiedDocs.has(p.doc)) continue;
        if (p.isGeneric) {
          if (p.kind === 0 || !new RegExp(`\\b${escapeRegex(p.phrase)}\\b`, 'i').test(exClause)) continue;
        }
        if (phraseMatches(p, exClause, excludedSeq, exContextText)) excludedDocs.add(p.doc);
      }
      for (const [doc] of excludedSeq.length ? synonymHits(idx, excludedSeq) : new Map<number, string>()) {
        if (!affirmedQualifiedDocs.has(doc)) excludedDocs.add(doc);
      }
      const cleanedExcludedBmText = exClause.replace(EXCLUDED_BOILERPLATE_RE, ' ');
      const excludedTokens = buildBmTokens(cleanedExcludedBmText);
      const excludedBm = buildSyntaxGuardedBm(exClause, excludedTokens);
      for (const [doc, exB] of excludedBm) {
        if (affirmedQualifiedDocs.has(doc) || excludedDocs.has(doc)) continue;
        if ((exB.fieldMask & BM25_IDENTITY_FIELD_MASK) === 0) continue;
        if (bm25MatchedCount(exB) < 2) continue;
        const selfGuards = docAcronymGuards.get(doc);
        let validHits = 0;
        let nonGenericIdentityHits = 0;
        let blocked = false;
        for (let i = 0; i < excludedTokens.length; i++) {
          const bit = i < 30 ? 1 << i : 0;
          const hit = bit ? Boolean(exB.wordMask & bit) : Boolean(exB.extraWords?.has(i));
          if (!hit) continue;
          const { tok } = excludedTokens[i];
          const aGuard = selfGuards?.get(tok);
          if (aGuard && !matchesAcronymGuard(exClause, aGuard, exContextText)) {
            blocked = true;
            break;
          }
          validHits++;
          const isIdHit = bit ? Boolean(exB.identityWordMask & bit) : Boolean(exB.extraIdentityWords?.has(i));
          if (isIdHit && !GENERIC_SINGLE_WORD_TRIGGERS.has(tok)) nonGenericIdentityHits++;
        }
        if (!blocked && validHits >= 2 && nonGenericIdentityHits >= 1) excludedDocs.add(doc);
      }
    }
  }

  // Score detached `because`/`since` rationale clauses only against non-excluded documents (and skip companion assumptions
  // of excluded methods when the rationale states the assumption fails/doesn't hold) so explaining why a prohibited method fails
  // ("Do not use IV because the IV estimate is biased", "Do not use DiD because parallel trends don't hold") never cancels
  // `excludedDocs` or promotes a rejected method's pre-check, while missing system safeguards ("because no idempotency key is sent") still ground.
  if (rationaleClauses.length > 0) {
    const excludedCompanionDocs = new Set<number>();
    if (excludedDocs && excludedDocs.size > 0) {
      const sameDomainCompanions = getSameDomainCompanions();
      for (const exDoc of excludedDocs) {
        for (const compIdx of sameDomainCompanions[exDoc]) {
          if (!scored[compIdx].strongHit) excludedCompanionDocs.add(compIdx);
        }
      }
    }
    for (const rClause of rationaleClauses) {
      const isViolation = ASSUMPTION_VIOLATION_RATIONALE_RE.test(rClause);
      const isBlockedDoc = (doc: number) => Boolean(excludedDocs?.has(doc) || (isViolation && excludedCompanionDocs.has(doc)));
      const rSeq = tokens(rClause).map(resolveToken);
      const rBmTokens = buildBmTokens(rClause);
      const rBm = buildSyntaxGuardedBm(rClause, rBmTokens);
      for (const [doc, v] of rBm) {
        if (!isBlockedDoc(doc)) scored[doc].s += W_BM25 * v.score;
      }
      for (const p of collectCandidatePhrases(rSeq)) {
        if (!phraseMatches(p, rClause, rSeq)) continue;
        if (isBlockedDoc(p.doc)) {
          if (isViolation && excludedCompanionDocs.has(p.doc)) excludedDocs?.add(p.doc);
          continue;
        }
        const x = scored[p.doc];
        x.s += (p.kind === 0 ? (p.isGeneric ? W_TRIGGER * 0.5 : W_TRIGGER) : p.isGeneric ? W_AKA * 0.5 : W_AKA) * (p.seq.length > 1 ? 1.25 : 1);
        const label = p.kind === 0 ? p.phrase : p.phrase.toLowerCase();
        if (!x.matched.includes(label)) x.matched.push(label);
        if (p.isGeneric) x.genericStems.add(p.seq.join(' '));
        else {
          x.curatedHit = true;
          x.strongHit = true;
        }
      }
      for (const [doc, phrase] of rSeq.length ? synonymHits(idx, rSeq) : new Map<number, string>()) {
        if (isBlockedDoc(doc)) {
          if (isViolation && excludedCompanionDocs.has(doc)) excludedDocs?.add(doc);
          continue;
        }
        scored[doc].s += W_SYNONYM;
        if (!scored[doc].matched.includes(phrase)) scored[doc].matched.push(phrase);
        scored[doc].curatedHit = true;
        scored[doc].strongHit = true;
      }
    }
  }

  // Score agent-extracted mechanism hypotheses (`concepts`) when provided. Each concept slot
  // resolves to at most one best-matching catalog term so partial sub-phrases never spray off-domain bystanders.
  let activeConcepts = 0;
  if (conceptSlots.size > 0) {
    const docAcronymGuards = getDocAcronymGuards();
    const docSyntaxGuards = getDocSyntaxGuards();
    const names = getNames();
    const docIdentity = getDocIdentityStems();

    for (const variants of conceptSlots.values()) {
      let slotWinnerDoc = -1;
      let slotWinnerDelta = 0;
      let slotWinnerLabel = '';

      for (const rawConcept of variants) {
        if (EXPLICIT_OUT_OF_SCOPE_RE.test(rawConcept)) continue;
        const affirmedConcept = breakoutAffirmedText(rawConcept).trim();
        const lowerConcept = affirmedConcept.toLowerCase();
        if (!affirmedConcept || CONCEPT_NEGATED_PREFIX_RE.test(lowerConcept)) continue;
        const pq = parseQuery(affirmedConcept);
        if (!pq.normalized || !pq.words.length) continue;
        const cWordStems = pq.words.map(resolveToken);
        const cSeq = tokens(affirmedConcept).map(resolveToken);
        // Purely generic multi-word idioms ("one row per", "active customers") never solo-qualify a concept;
        // lowercase 1-word generic stems still reach `curatedByDoc` so context-cued acronym aliases (e.g. `late` + `treatment effect`)
        // run through `matchesAcronymGuard` before generic rejection.
        if ((cSeq.length > 1 && GENERIC_MULTI_WORD_TRIGGERS.has(cSeq.join(' '))) || GENERIC_MULTI_WORD_TRIGGERS.has(cWordStems.join(' '))) {
          continue;
        }
        const isLowerSingleGeneric =
          cSeq.length === 1 && !/[A-Z]/.test(affirmedConcept) && GENERIC_SINGLE_WORD_TRIGGERS.has(cSeq[0]);
        const cContextText = affirmedContext ? `${affirmedConcept} ${affirmedContext}` : affirmedConcept;
        const computeConceptHits = (filter?: (doc: number) => boolean) => {
          const rawHits = searchIndex(idx, affirmedConcept, { prefixLast: false, names, filter });
          let sanitizedHits: typeof rawHits | null = null;
          for (const h of rawHits) {
            const sGuards = docSyntaxGuards.get(h.doc);
            if (!sGuards) continue;
            const nonSyntaxStems = phraseLookup.nonSyntaxIdentityStems.get(h.doc);
            const hasInvalidSyntaxStem = pq.words.some((w) => {
              const tok = resolveToken(w);
              const sg = sGuards.get(tok);
              return Boolean(sg && !sg.test(affirmedConcept) && !nonSyntaxStems?.has(tok));
            });
            if (!hasInvalidSyntaxStem) continue;
            if (!sanitizedHits) sanitizedHits = [...rawHits];
            const keptWords = pq.words.filter((w) => {
              const tok = resolveToken(w);
              const sg = sGuards.get(tok);
              return !(sg && !sg.test(affirmedConcept) && !nonSyntaxStems?.has(tok));
            });
            const cleanHit = keptWords.length
              ? searchIndex(idx, keptWords.join(' '), { prefixLast: false, names, filter: (d) => d === h.doc }).find(
                  (ch) => ch.doc === h.doc && !ch.fuzzy,
                )
              : undefined;
            const pos = sanitizedHits.findIndex((sh) => sh.doc === h.doc);
            if (pos >= 0) {
              if (cleanHit) sanitizedHits[pos] = cleanHit;
              else sanitizedHits.splice(pos, 1);
            }
          }
          if (sanitizedHits) {
            sanitizedHits.sort((a, b) => b.score - a.score || a.doc - b.doc);
            return sanitizedHits;
          }
          return rawHits;
        };

        const cStemSet = new Set(cWordStems);
        const reqWordStems = wordTokens(curatedText).map(resolveToken);
        const ctxStemSet = new Set([...cWordStems, ...reqWordStems]);
        const countDocIdentityHits = (doc: number) => {
          const idSet = docIdentity.allIdentityStems[doc];
          let cnt = 0;
          for (const st of cStemSet) if (idSet.has(st)) cnt++;
          return cnt;
        };

        const curatedByDoc = new Map<number, { boost: number; label: string; matchedLen: number }>();
        for (const p of collectCandidatePhrases(cSeq)) {
          // Concepts name canonical mechanisms (titles / aliases / canonical slugs), not user-prompt symptom triggerPhrases.
          if (p.kind === 0 || p.isGeneric) continue;
          if (!phraseMatches(p, affirmedConcept, cSeq, cContextText)) continue;
          const isExplicitAcronym = Boolean(p.acronymRe) || Boolean(p.explicitAcronymRe?.test(affirmedConcept));
          // Inside a >=3-token concept phrase (`cSeq.length >= 3`), a non-acronym 1-token alias ("whitespace", "upsert")
          // must be corroborated by >=2 non-syntax alphanumeric identity stems of that entry, while exact punctuated
          // single-token identifiers ("pg_advisory_lock", "max.poll.interval.ms") have `cSeq.length === 1` and stay intact.
          if (p.seq.length === 1 && cSeq.length >= 3 && !isExplicitAcronym && countDocIdentityHits(p.doc) < 2) {
            continue;
          }
          const boost = W_AKA * (1 + 0.35 * (p.seq.length - 1));
          const label = p.phrase.toLowerCase();
          const prev = curatedByDoc.get(p.doc);
          if (!prev || boost > prev.boost) curatedByDoc.set(p.doc, { boost, label, matchedLen: p.contentStemLen });
        }
        if (!isLowerSingleGeneric) {
          for (const [doc, phrase] of synonymHits(idx, cSeq)) {
            const synLen = uniqueContentStems(phrase).length || 1;
            if (synLen === 1 && cSeq.length >= 3 && countDocIdentityHits(doc) < 2) continue;
            // A <=2-stem synonym covering <=50% of a >=4-word concept whose target title shares <50% stems with (concept + request) is an off-domain homonym.
            if (synLen <= 2 && pq.words.length >= 4 && synLen / pq.words.length <= 0.5) {
              const tStems = docIdentity.titleStems[doc];
              if (tStems.length > 0 && tStems.filter((st) => ctxStemSet.has(st)).length / tStems.length < 0.5) continue;
            }
            const boost = W_SYNONYM * 1.25;
            const prev = curatedByDoc.get(doc);
            if (!prev || boost > prev.boost) curatedByDoc.set(doc, { boost, label: phrase, matchedLen: synLen });
          }
        }

        // Focused multi-token concept-index rescue for standard textbook phrasing without a verbatim alias substring,
        // and as a full-phrase competitor when curated matches only covered <=50% of a >=4-word concept.
        // Single-word concepts never use searchIndex rescue.
        let maxCuratedLen = 0;
        for (const v of curatedByDoc.values()) if (v.matchedLen > maxCuratedLen) maxCuratedLen = v.matchedLen;
        const needRescueCheck =
          pq.words.length >= 2 &&
          (curatedByDoc.size === 0 || (pq.words.length >= 4 && maxCuratedLen / pq.words.length <= 0.5));
        const hits = needRescueCheck
          ? computeConceptHits()
          : curatedByDoc.size > 0
            ? computeConceptHits((d) => curatedByDoc.has(d))
            : [];

        if (needRescueCheck) {
          const top1 = hits[0];
          if (top1 && !top1.fuzzy && !curatedByDoc.has(top1.doc)) {
            const cBmTokens = buildBmTokens(affirmedConcept);
            const cBm = buildSyntaxGuardedBm(affirmedConcept, cBmTokens);
            const b1 = cBm.get(top1.doc);
            const selfAcronymGuards = docAcronymGuards.get(top1.doc);
            let blockedGuard = false;
            let mc = 0;
            let idCount = 0;
            for (let i = 0; i < cBmTokens.length; i++) {
              const bit = i < 30 ? 1 << i : 0;
              const hit = bit ? Boolean((b1?.wordMask ?? 0) & bit) : Boolean(b1?.extraWords?.has(i));
              if (!hit) continue;
              const { tok } = cBmTokens[i];
              const aGuard = selfAcronymGuards?.get(tok);
              if (aGuard && !matchesAcronymGuard(affirmedConcept, aGuard, cContextText)) {
                blockedGuard = true;
                break;
              }
              mc++;
              if (bit ? Boolean((b1?.identityWordMask ?? 0) & bit) : Boolean(b1?.extraIdentityWords?.has(i))) {
                idCount++;
              }
            }
            if (!blockedGuard) {
              const coverage = mc / pq.words.length;
              const hasSignal =
                top1.fields.includes('term') || top1.fields.includes('aka') || top1.fields.includes('trigger') || top1.synonym;
              const r12 = hits[1]?.score ? top1.score / hits[1].score : Infinity;
              const r15 = hits[4]?.score ? top1.score / hits[4].score : Infinity;
              const tStems = docIdentity.titleStems[top1.doc];
              const tHitConcept = tStems.filter((st) => cStemSet.has(st)).length;
              const tHitCtx = tStems.filter((st) => ctxStemSet.has(st)).length;
              const titleCov = tStems.length ? tHitConcept / tStems.length : 0;
              const titleCtxCov = tStems.length ? tHitCtx / tStems.length : 0;
              let bestAkaCov = 0;
              for (const aStems of docIdentity.multiTokenAkaStems[top1.doc]) {
                const aHit = aStems.filter((st) => cStemSet.has(st)).length;
                bestAkaCov = Math.max(bestAkaCov, aHit / aStems.length);
              }
              const targetIdOk =
                titleCov >= 0.55 ||
                bestAkaCov >= 0.75 ||
                (bestAkaCov >= 0.65 && (titleCtxCov >= 0.5 || (pq.words.length === 2 && tHitConcept >= 1)));
              const admitted =
                mc >= 2 &&
                idCount >= 2 &&
                coverage >= 0.6 &&
                targetIdOk &&
                hasSignal &&
                ((top1.score >= 22 && (r12 >= 1.2 || r15 >= 1.8)) ||
                  (idCount >= 2 && top1.score >= 15 && (r12 >= 1.25 || r15 >= 1.8)));
              if (admitted) {
                curatedByDoc.set(top1.doc, {
                  boost: W_AKA * (1 + 0.35 * (idCount - 1)),
                  label: affirmedConcept,
                  matchedLen: mc,
                });
              }
            }
          }
        }

        if (curatedByDoc.size > 0) {
          const searchScoreByDoc = new Map<number, number>();
          for (const h of hits) {
            if (!h.fuzzy && curatedByDoc.has(h.doc)) searchScoreByDoc.set(h.doc, h.score);
          }
          let bestDoc = -1;
          let bestRankScore = -Infinity;
          let bestLabel = '';
          let bestBoost = 0;
          for (const [doc, info] of curatedByDoc) {
            const rankScore = info.boost + (searchScoreByDoc.get(doc) ?? 0) * 0.5;
            if (rankScore > bestRankScore || (rankScore === bestRankScore && doc < bestDoc)) {
              bestRankScore = rankScore;
              bestDoc = doc;
              bestLabel = info.label;
              bestBoost = info.boost;
            }
          }
          if (bestDoc >= 0) {
            const delta = W_CONCEPT + bestBoost + Math.min(12, (searchScoreByDoc.get(bestDoc) ?? 0) * 0.15);
            if (delta > slotWinnerDelta) {
              slotWinnerDoc = bestDoc;
              slotWinnerDelta = delta;
              slotWinnerLabel = bestLabel;
            }
          }
        }
      }

      // If this concept slot resolved to a mechanism explicitly excluded/negated in `request`, drop the slot completely.
      if (slotWinnerDoc >= 0 && excludedDocs?.has(slotWinnerDoc)) {
        continue;
      }
      if (slotWinnerDoc >= 0) {
        activeConcepts++;
        const x = scored[slotWinnerDoc];
        x.s += slotWinnerDelta;
        if (!x.matched.includes(slotWinnerLabel)) x.matched.push(slotWinnerLabel);
        x.strongHit = true;
      }
    }
  }
  const includeCompanions = opts.includeCompanions ?? activeConcepts === 0;

  // Only terms with at least one non-generic curated phrase / alias / symptom / BM25F-breakout / concept hit
  // qualify directly; generic-only request triggers qualify only when companion/request expansion is active and either
  // (a) corroborated by a request-side curated signal plus multi-token affirmed BM25F evidence, or
  // (b) >= 2 distinct generic triggers converge on the same term with affirmed BM25F identity/trigger backing.
  const hasCuratedSignal = scored.some((x) => x.curatedHit);
  const qualifies = (x: (typeof scored)[number]) => {
    if (excludedDocs?.has(x.i)) return false;
    if (!x.matched.length) return false;
    if (x.strongHit) return true;
    if (activeConcepts > 0 && !includeCompanions) return false;
    const b = breakoutBm.get(x.i);
    const hasIdentityOrTrigger = ((b?.fieldMask ?? 0) & (BM25_IDENTITY_FIELD_MASK | (1 << 2))) !== 0;
    if (!hasIdentityOrTrigger) return false;
    const m = bm25MatchedCount(b);
    const s = b?.score ?? 0;
    if (x.genericStems.size >= 2 && m >= MULTI_GENERIC_MIN_TOKENS && s >= MULTI_GENERIC_MIN_SCORE) return true;
    return hasCuratedSignal && m >= GENERIC_CORROBORATE_MIN_TOKENS && s >= GENERIC_CORROBORATE_MIN_SCORE;
  };
  const primary = scored.filter(qualifies).sort((a, b) => b.s - a.s || a.i - b.i);
  for (const top of primary.slice(0, 3)) {
    if (!top.strongHit) continue;
    for (const c of top.t.companionTerms) {
      const target = scored[termIndex(c)];
      if (!target || excludedDocs?.has(target.i)) continue; // planned companion or explicitly excluded in request
      if (qualifies(target) && target.matched.some((m) => !m.startsWith('companion of'))) {
        target.s += W_COMPANION;
      } else if (includeCompanions) {
        // A companion-only (or uncorroborated generic-hit) term ranks below the term that pulled it in, never above it.
        if (!target.matched.some((m) => m.startsWith('companion of'))) target.matched.push(`companion of ${top.t.slug}`);
        target.s = Math.min(target.s + W_COMPANION, top.s * 0.9);
      }
    }
  }
  const pool = scored
    .filter((x) => qualifies(x) || x.matched.some((m) => m.startsWith('companion of')))
    .sort((a, b) => b.s - a.s || a.i - b.i);
  const ranked: typeof pool = [];
  const perDomain = new Map<DomainSlug, number>();
  while (ranked.length < maxTerms && pool.length) {
    let best = 0;
    let bestAdj = -Infinity;
    pool.forEach((x, k) => {
      const adj = x.s * DOMAIN_DIVERSITY ** (perDomain.get(x.t.domain) ?? 0);
      if (adj > bestAdj || (adj === bestAdj && x.i < pool[best].i)) {
        bestAdj = adj;
        best = k;
      }
    });
    const [pick] = pool.splice(best, 1);
    ranked.push(pick);
    perDomain.set(pick.t.domain, (perDomain.get(pick.t.domain) ?? 0) + 1);
  }

  const domainScore = new Map<DomainSlug, number>();
  for (const r of ranked) domainScore.set(r.t.domain, (domainScore.get(r.t.domain) ?? 0) + r.s);
  const topDomain = Math.max(0, ...domainScore.values());
  const detectedDomains = [...domainScore.entries()]
    .filter(([, v]) => v >= topDomain * 0.25)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([d]) => d);

  const recommendedTerms: ReframedTerm[] = ranked.map(({ t, s, matched }) => {
    const phrases = matched.filter((m) => !m.startsWith('companion of'));
    const why = phrases.length
      ? `Matched ${phrases.slice(0, 3).map((m) => `'${m}'`).join(' / ')} — ${t.short}`
      : `Named alongside ${matched[0].replace('companion of ', '')} — ${t.short}`;
    return {
      slug: t.slug,
      term: t.term,
      domain: t.domain,
      primaryVoice: t.voiceLineage.primaryVoice,
      score: round(s),
      matched,
      whyItMatters: why,
      implementationNote: promptRule(t),
      antiPatternsToAvoid: t.antiPatterns,
      url: termUrl(t.slug, opts.origin),
    };
  });

  return {
    request,
    detectedDomains,
    recommendedTerms,
    reframedPromptScaffold: buildReframeScaffold(request, ranked.map((r) => r.t), opts.origin),
    engine: 'deterministic: trigger phrases ×4, aliases ×3, symptom map ×5, peakiness-gated BM25F breakout & ×1 boost, companion boost, domain diversification; no LLM',
  };
}

const SQL_DOMAINS = new Set<DomainSlug>([
  'data-engineering',
  'data-modeling-architecture',
  'analytics-engineering',
  'data-governance-contracts-quality',
]);
const AI_DOMAINS = new Set<DomainSlug>(['ai-engineering-llms', 'agentic-systems-evals']);
const MODEL_DOMAINS = new Set<DomainSlug>([
  'statistics-experimentation-causal',
  'forecasting-time-series',
  'machine-learning-deep-learning',
]);
const PRODUCT_MARKETING_DOMAINS = new Set<DomainSlug>([
  'product-behavior-analytics',
  'customer-segmentation-churn-clv',
  'ecommerce-retail-marketing-analytics',
]);
const PM_DOMAINS = new Set<DomainSlug>(['product-management']);
const ENGINEERING_DOMAINS = new Set<DomainSlug>([
  'frontend-ui-engineering',
  'backend-apis-architecture',
  'systems-design-infra',
  'security-appsec',
  'ontology-knowledge-graphs',
  'game-dev-graphics',
]);
const DESIGN_DOMAINS = new Set<DomainSlug>(['ui-ux-design', 'ai-image-video-generation', 'motion-visual-design']);
const FINANCE_QUANT_DOMAINS = new Set<DomainSlug>(['financial-analysis-investing', 'algorithmic-quant-trading']);
const SQL_HINT = /\b(sql|warehouse|dbt|table|join|schema|postgres|snowflake|bigquery|redshift|databricks|iceberg)\b/i;

function scaffoldFooter(request: string, terms: readonly LexiconTerm[]): string {
  const domains = [...new Set(terms.map((t) => t.domain))];
  if (domains.some((d) => SQL_DOMAINS.has(d)) || SQL_HINT.test(request)) {
    return 'Before writing code or SQL, state the table grain, metric definitions, and validation plan you will use.';
  }
  if (domains.every((d) => AI_DOMAINS.has(d))) {
    return 'Before implementing, state the tool boundaries, context/loop budgets, and eval criteria you will use.';
  }
  if (domains.every((d) => MODEL_DOMAINS.has(d))) {
    return 'Before modeling or shipping, state the split or experimental design, target metrics, and validation plan you will use.';
  }
  if (domains.every((d) => PRODUCT_MARKETING_DOMAINS.has(d))) {
    return 'Before analyzing or shipping, state the entity definitions, attribution or cohort windows, and validation checks you will use.';
  }
  if (domains.every((d) => PM_DOMAINS.has(d))) {
    return 'Before scoping or building, state the target customer outcome, riskiest assumption, and launch/eval criteria you will use.';
  }
  if (domains.every((d) => ENGINEERING_DOMAINS.has(d))) {
    return 'Before coding, state the failure modes, trust boundaries, concurrency/latency constraints, and verification plan you will use.';
  }
  if (domains.every((d) => DESIGN_DOMAINS.has(d))) {
    return 'Before designing or building, state the user job, interaction states, accessibility bar, and critique criteria you will use.';
  }
  if (domains.every((d) => FINANCE_QUANT_DOMAINS.has(d))) {
    return 'Before modeling or trading, state the definitions, units, horizon, risk limits, and reconciliation or out-of-sample checks you will use.';
  }
  return 'Before implementing, state the key definitions, constraints, and validation plan you will use.';
}

export type { SynthesisMode };

/** Display label per mode (ground-and-rewrite prompt heading, /api/ground.json `synthesisLabel`). */
export const SYNTHESIS_LABELS: Readonly<Record<SynthesisMode, string>> = {
  'technical-spec': 'Technical Spec',
  'analysis-brief': 'Analysis / Decision Brief',
  'product-brief': 'Product / Discovery Brief',
  'financial-memo': 'Financial / Risk Memo',
  'creative-brief': 'Design / Creative Brief',
};

/** Every synthesis mode, derived from the exhaustive label registry so new modes cannot drift out. */
export const SYNTHESIS_MODES: readonly SynthesisMode[] = Object.keys(SYNTHESIS_LABELS) as SynthesisMode[];

export function isSynthesisMode(mode: unknown): mode is SynthesisMode {
  return typeof mode === 'string' && (SYNTHESIS_MODES as readonly string[]).includes(mode);
}

/** The leading detected domain decides the shape; no domain (or an unknown one) falls back to a Technical Spec. */
export function detectSynthesisMode(detectedDomains: readonly DomainSlug[]): SynthesisMode {
  const primary = detectedDomains[0];
  return (primary && getDomain(primary)?.synthesisMode) || 'technical-spec';
}

function blockquote(text: string): string {
  return text
    .trim()
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n');
}

const SYNTHESIS_TEMPLATES: Record<SynthesisMode, { instructions: string }> = {
  'technical-spec': {
    instructions: [
      'Rewrite the user request into a crisp, cohesive **Technical Spec** using the grounded terms above as hard constraints:',
      '- **Goal & Boundaries:** What to build, target architecture/interfaces, and explicit non-goals.',
      '- **Data / State / Failure-Mode Constraints:** Weave the grounded slugs directly into concrete design rules (grain, idempotency, retries, isolation, guardrails, latency/perf budgets).',
      '- **Anti-Patterns Forbidden:** Explicitly rule out each relevant anti-pattern listed above.',
      '- **Verification & Acceptance Criteria:** Concrete tests, invariants, or eval checks that prove correctness.',
      '- **Assumptions & Open Questions:** State what is inferred vs. what needs confirmation before building.',
    ].join('\n'),
  },
  'analysis-brief': {
    instructions: [
      'Rewrite the user request into a crisp, cohesive **Analysis / Decision Brief** using the grounded terms above as hard methodological constraints:',
      '- **Decision & Question:** What decision this analysis informs and the exact target metric(s).',
      '- **Unit, Grain & Windows:** Exact entity grain, cohort/attribution/conversion windows, and denominator inclusions (no silent survivorship bias).',
      '- **Methodology & Bias Guards:** Experimental, causal, forecasting, or statistical design anchored to the grounded slugs above.',
      '- **Reconciliation & Validation Checks:** Sanity checks, holdout/walk-forward validation, interval coverage, or segment stratification checks.',
      '- **Assumptions & Open Questions:** Name missing definitions or data caveats explicitly before running queries.',
    ].join('\n'),
  },
  'product-brief': {
    instructions: [
      'Rewrite the user request into a crisp, cohesive **Product / Discovery Brief** using the grounded terms above as hard constraints:',
      '- **Target Outcome vs. Output:** The measurable customer/business outcome this bet moves (not a feature-count target).',
      '- **Customer Opportunity & Riskiest Assumptions:** Who experiences the pain, competing solution bets, and the smallest pre-build validation test.',
      '- **Scope, Launch Bar & Guardrails:** Appetite/timebox, rollout rings, guardrail metrics (and eval pass bar if AI-powered).',
      '- **Anti-Patterns Forbidden:** Explicitly rule out feature-factory, big-bang, or unvalidated-assumption traps listed above.',
      '- **Open Decisions:** Reversible (two-way) vs. irreversible (one-way) calls that need sign-off.',
    ].join('\n'),
  },
  'financial-memo': {
    instructions: [
      'Rewrite the user request into a crisp, cohesive **Financial / Risk Memo** using the grounded terms above as hard methodological constraints:',
      '- **Decision & Exposure:** The capital, pricing, or risk decision this memo informs and the exact quantity at stake.',
      '- **Definitions, Horizon & Units:** Exact measure definitions, currency/units, time horizon, and accrual vs. cash basis.',
      '- **Model, Assumptions & Sensitivities:** Valuation, risk, or quantitative method anchored to the grounded slugs, with key drivers stress-tested.',
      '- **Controls & Reconciliation:** Tie-outs to source ledgers, backtests or out-of-sample checks, and the risk limits that apply.',
      '- **Assumptions & Open Questions:** Mark unknown figures as `[ASSUMPTION]` or `[OPEN QUESTION]`; never invent rates, prices, or balances.',
    ].join('\n'),
  },
  'creative-brief': {
    instructions: [
      'Rewrite the user request into a crisp, cohesive **Design / Creative Brief** using the grounded terms above as hard constraints:',
      '- **Audience, Job & Outcome:** Who it is for, the job they are hiring it for, and the measurable outcome it should move.',
      '- **Principles & Constraints:** Brand, accessibility (WCAG), platform, and content constraints woven from the grounded slugs.',
      '- **Deliverables & Fidelity:** The concrete artifacts (flows, states, components, assets) and the fidelity each needs.',
      '- **Anti-Patterns Forbidden:** Explicitly rule out each relevant anti-pattern listed above.',
      '- **Review Bar & Open Questions:** How the work will be critiqued or tested with users, and what needs a decision before production.',
    ].join('\n'),
  },
};

/**
 * Layer 2 synthesis prompt builder (deterministic, $0 server LLM cost). Runs Layer 1 grounding
 * and returns a ready-to-execute instruction block for the caller's LLM adapted to discipline.
 */
export function buildSynthesisPrompt(
  request: string,
  opts: {
    context?: string;
    mode?: SynthesisMode | 'auto';
    maxTerms?: number;
    concepts?: readonly string[];
    includeCompanions?: boolean;
    origin?: string;
  } = {},
) {
  const grounded = reframeRequest(request, {
    maxTerms: opts.maxTerms,
    concepts: opts.concepts,
    includeCompanions: opts.includeCompanions,
    origin: opts.origin,
  });
  const resolvedMode: SynthesisMode = opts.mode && opts.mode !== 'auto' ? opts.mode : detectSynthesisMode(grounded.detectedDomains);
  const template = { label: SYNTHESIS_LABELS[resolvedMode], ...SYNTHESIS_TEMPLATES[resolvedMode] };
  const parts = [
    `You are rewriting a vague request into an S-tier **${template.label}** grounded in ${BRAND.name} practitioner vocabulary.`,
    '',
    '### Original Request',
    blockquote(request),
    ...(opts.context?.trim() ? ['', '### Additional Context', opts.context.trim()] : []),
    '',
    '### Layer 1 Grounded Vocabulary (Deterministic Lookup)',
    grounded.reframedPromptScaffold,
    '',
    `### Layer 2 Synthesis Instructions (${template.label})`,
    template.instructions,
    '',
    'If you need deeper implementation notes, typical values, or formulas, call `get_terms` once with up to 5 of those slugs. After drafting the brief/spec, run `audit_spec` on your draft before executing.',
  ];
  return { mode: resolvedMode, label: template.label, grounded, text: parts.join('\n') };
}

/**
 * Layer 2 hardening prompt builder (deterministic, $0 server LLM cost). Runs Layer 1 `audit_spec`
 * and instructs the caller's LLM to produce a hardened revision with zero invented metrics.
 */
export function buildHardenPrompt(spec: string, opts: { focusDomain?: DomainSlug; maxFindings?: number; origin?: string } = {}) {
  const audited = sharpenSpec(spec, { focusDomain: opts.focusDomain, maxFindings: opts.maxFindings, origin: opts.origin });
  const parts = [
    `You are hardening a draft spec/plan using ${BRAND.name}'s deterministic audit findings.`,
    '',
    '### Draft Spec',
    '````markdown',
    spec.trim(),
    '````',
    '',
    '### Layer 1 Deterministic Audit Findings',
    audited.sharpenedChecklist,
    '',
    '### Layer 2 Hardening Instructions',
    '- Revise the draft so every **critical missing term** and **anti-pattern finding** above is resolved with concrete, enforceable constraints.',
    '- Address relevant **recommended** and **companion** items where they apply to the system scope.',
    '- Do NOT invent fake benchmarks, SLAs, or table names; mark unknowns as explicit `[ASSUMPTION]` or `[OPEN QUESTION]`.',
    '- Finish with a short diff summary naming each resolved slug (`slug-name`) and fetch any unfamiliar slugs with one `get_terms` call (up to 5 slugs).',
  ];
  return { audited, text: parts.join('\n') };
}

function buildReframeScaffold(request: string, terms: LexiconTerm[], origin?: string): string {
  const u = originUrls(origin);
  if (!terms.length) {
    return [
      `## Reframed request`,
      blockquote(request),
      '',
      `No ${BRAND.name} term matched this request. Name the data entities, metrics, pipelines, models or agent behaviors involved, or browse ${u.termsJson} / call \`search_terms\` on ${u.mcp}.`,
    ].join('\n');
  }
  return [
    `## Reframed request`,
    blockquote(request),
    '',
    `Build this using precise ${BRAND.name} vocabulary (${u.origin}). Treat each line as a hard constraint:`,
    '',
    ...terms.map((t, i) => `${i + 1}. **${t.term}** (\`${t.slug}\`): ${t.short}\n   - Avoid: ${promptAvoid(t)}`),
    '',
    `### Acceptance criteria`,
    ...terms.map((t) => `- [ ] **${t.term}** (\`${t.slug}\`): ${promptRule(t)}`),
    '',
    `${scaffoldFooter(request, terms)} Look up details with \`get_terms\` on ${u.mcp} or GET ${u.termsJson}.`,
  ].join('\n');
}

// ───────────────────────────── sharpen_spec ─────────────────────────────

export interface CoveredTerm {
  slug: string;
  term: string;
  evidence: string;
}

interface Mention extends CoveredTerm {
  /** Named by canonical term/slug (strong) vs. only a broad alias like "RAG" or "guardrails" (weak). */
  strong: boolean;
}

export interface MissingTerm {
  slug: string;
  term: string;
  domain: DomainSlug;
  severity: Severity;
  triggeredBy: string[];
  riskIfOmitted: string;
  constraintToAdd: string;
  url: string;
}

export interface AntiPatternFinding {
  slug: string;
  term: string;
  evidence: string;
  risk: string;
  fix: string;
  url: string;
}

export interface MissingCompanion {
  slug: string;
  term: string;
  companionOf: string;
  why: string;
  url: string;
}

export interface SharpenResult {
  coveredTerms: CoveredTerm[];
  /** Live terms whose trigger phrases appear (affirmatively) in the draft. */
  matchedTerms: Array<{ slug: string; term: string; phrases: string[] }>;
  missingCriticalTerms: MissingTerm[];
  antiPatternFindings: AntiPatternFinding[];
  missingCompanions: MissingCompanion[];
  sharpenedChecklist: string;
  detectedConcepts: string[];
  focusDomain: DomainSlug | null;
  totalFindings: number;
  truncated: boolean;
  engine: string;
}

/** Words that turn a mention into an explicit omission ("walk-forward validation is deferred", "no lookback yet"). */
// Deliberately narrow for coverage: a false "missing" is a safer audit error than a false "covered".
const NEGATION =
  /\b(no|not|never|without|lack|lacks|lacking|missing|skip|skipped|skipping|defer|(?<!tax[- ])deferred(?!\s+(?:revenue|tax(?:es)?|income|compensation)\b)|tbd|out of scope|n\/a|omit|omitted|don['’]?t|doesn['’]?t|didn['’]?t|won['’]?t|will not|haven['’]?t|hasn['’]?t|aren['’]?t|isn['’]?t|none)\b/i;
/** Broader negation for anti-pattern signatures ("never use SELECT DISTINCT" is not a finding). */
const SIGNATURE_NEGATION =
  /\b(not|never|avoid|avoids|avoiding|don['’]?t|do not|doesn['’]?t|does not|no longer|without using)\b/i;

const LIST_MARKER_PREFIX_RE = /^\s*(?:[-*•]+|\d+[.)])\s+/;
// Case-sensitive on trailing lowercase words so mixed/uppercase acronyms (`DiD`, `IN`) never match English auxiliaries.
// Function words always fold across a line break; verb tails (derived from DIRECTIVE_BASE_VERBS_SRC) and trailing commas
// fold only when the next line does not begin an independent directive, prohibition, or scope exclusion.
const DANGLING_FUNCTION_TAIL_RE =
  /\b(?:is|are|was|were|be|do|does|did|not|never|must|should|will|would|can|could|cannot|don['’]?t|doesn['’]?t|didn['’]?t|won['’]?t|shouldn['’]?t|mustn['’]?t|can['’]?t|avoid|instead|rather|no\s+need|out\s+of|of|for|to|with|without|in|on|by|from|into|than|because|since|a|an|the)\s*$/;
const DANGLING_COORD_TAIL_RE = /\b(?:and|or|nor|but|while|whereas)\s*$/;
const DANGLING_VERB_OR_COMMA_TAIL_RE = new RegExp(
  `(?:,\\s*$|\\b(?:${DIRECTIVE_BASE_VERBS_SRC}|using|rely|focus|stick|go)\\s*$)`,
);
const INDEPENDENT_LOWERCASE_LINE_START_RE =
  /^(?:no\b|there\b|(?:we|i|you|they|it)(?:\s|['’])|select\b|with\b|from\b|where\b|left\b|right\b|inner\b|outer\b|full\b|cross\b|join\b|group\b|order\b|having\b|limit\b|union\b|insert\b|update\b|delete\b|create\b|alter\b|drop\b)/;

function splitSentences(rawText: string): string[] {
  const rawLines = rawText.replace(/\r\n?/g, '\n').split('\n');
  const logicalLines: string[] = [];
  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      logicalLines.push('');
      continue;
    }
    const isListItem = LIST_MARKER_PREFIX_RE.test(rawLine);
    const cleanLine = trimmed.replace(LIST_MARKER_PREFIX_RE, '');
    const prev = logicalLines.length > 0 ? logicalLines[logicalLines.length - 1] : '';
    if (!prev) {
      if (logicalLines.length > 0 && logicalLines[logicalLines.length - 1] === '') logicalLines[logicalLines.length - 1] = cleanLine;
      else logicalLines.push(cleanLine);
      continue;
    }
    const prevEndsTerminal = /[.!?;:]$/.test(prev);
    // Lowercase only Title-Cased trailing words (uppercase only at index 0, e.g. `. Avoid`, `. Never`) so mixed/all-caps acronyms (`DiD`, `IN`, `IV`) stay untouched.
    const prevNorm = prev.replace(/\b([A-Z])([a-z'’]+)\s*$/, (_, c: string, rest: string) => c.toLowerCase() + rest);
    const hasFunctionTail = !prevEndsTerminal && DANGLING_FUNCTION_TAIL_RE.test(prevNorm);
    const hasCoordTail = !prevEndsTerminal && DANGLING_COORD_TAIL_RE.test(prevNorm);
    const hasVerbOrCommaTail = !prevEndsTerminal && DANGLING_VERB_OR_COMMA_TAIL_RE.test(prevNorm);
    const cleanLower = cleanLine.toLowerCase();
    const startsAnchoredDirectiveOrProhibition =
      HEAD_PROHIBITION_RE.test(cleanLower) || ANCHORED_NEW_DIRECTIVE_RE.test(cleanLower);
    const startsScopeSentence = EXPLICIT_OUT_OF_SCOPE_RE.test(cleanLower) && !/^of\s+scope\b/.test(cleanLower);
    const continuesScopeOrCoord =
      /^(?:of\s+scope\b|need\s+for\b|(?:and|or|nor)\b)/.test(cleanLower) && !startsAnchoredDirectiveOrProhibition;
    const prevLower = prev.toLowerCase();
    const cleanHead = cleanLine.split(/[,;]/)[0] ?? cleanLine;
    const cleanHeadLower = cleanHead.toLowerCase();
    const continuesOpenRejection =
      /^[a-z]/.test(cleanLine) &&
      !startsAnchoredDirectiveOrProhibition &&
      !startsScopeSentence &&
      !INDEPENDENT_LOWERCASE_LINE_START_RE.test(cleanLower) &&
      !CLAUSE_FINITE_AUX_OR_VERB_RE.test(cleanHead) &&
      !PROBLEM_FRAME.test(cleanHeadLower) &&
      (HEAD_PROHIBITION_RE.test(prevLower) || CONTRAST_SPLIT.test(prevLower));
    if (
      !prevEndsTerminal &&
      !isListItem &&
      (hasFunctionTail ||
        (hasCoordTail && !startsAnchoredDirectiveOrProhibition) ||
        continuesScopeOrCoord ||
        continuesOpenRejection ||
        (hasVerbOrCommaTail && !startsAnchoredDirectiveOrProhibition && !startsScopeSentence))
    ) {
      logicalLines[logicalLines.length - 1] = `${prev} ${cleanLine}`;
    } else {
      logicalLines.push(cleanLine);
    }
  }
  return logicalLines.filter(Boolean).flatMap((line) => line.split(/(?<=[.!?;])\s+/));
}

const CONTRAST_SPLIT = /\b(?:instead\s+of|rather\s+than)\b/i;
const CLAUSE_SPLIT = new RegExp(
  `(?=\\b(?:and|but|while|whereas)\\s+(?:(?:please\\s+)?(?:(?:(?:we|i|you)\\s+)?${PROHIBITION_MODAL_NEG_SRC}|does\\s+not|doesn['’]?t|didn['’]?t|did\\s+not|no|not|without|lack|lacks|lacking|missing|avoid|avoids|avoiding|skip|skipping|omit|omitting|drop|dropping|haven['’]?t|hasn['’]?t|aren['’]?t|isn['’]?t)|(?:${DIRECTIVE_ACTOR_SRC}\\s+)?(?:${DIRECTIVE_BASE_VERBS_SRC}|using|building|implementing|adding|creating|writing)|we|it|they|i|pre-?aggregat\\w*)\\b|(?<!\\bwhether\\s+)\\bor\\s+not(?=\\s+[^\\s.!?;,)\\]}])|\\bso\\s+(?:that\\s+)?(?:(?:[a-z0-9_-]+\\s+){0,2})(?:no|not|never|do\\s+not|does\\s+not|don['’]?t|doesn['’]?t|won['’]?t|will\\s+not|no\\s+longer)\\b|\\bto\\s+avoid\\b|\\b(?:without|lacking|with\\s+no)\\b|,\\s+(?:(?:please\\s+)?(?:(?:(?:we|i|you)\\s+)?${PROHIBITION_MODAL_NEG_SRC}|does\\s+not|doesn['’]?t|didn['’]?t|did\\s+not|no|(?:(?:and|or)\\s+)?not|without|lack|lacks|lacking|missing|avoid\\s+using)|(?:(?:and|but|so|then)\\s+)?(?:${DIRECTIVE_ACTOR_SRC}\\s+)?${DIRECTIVE_BASE_VERBS_SRC})\\b)`,
  'i',
);

/** Mask loop-condition syntax like `while(not done)` and neutral `whether or not` idioms so they are not misread as English sentence negation. */
const stripLoopConditionNot = (s: string) =>
  s.replace(/\bwhile\s*\(?\s*not\s+\w+\)?/gi, 'while(cond)').replace(/\bwhether\s+or\s+not\b/gi, 'whether');

/** Clauses stating a failure mode happens ("causes layout thrashing", "has a cache stampede") are problem reports, not mitigation coverage. */
const PROBLEM_FRAME =
  /\b(causes?|causing|leads? to|suffers? from|has an?|have an?|prone to|vulnerable to)\b/i;

/** Prohibitions before a "without X" / "no X" clause flip it into a positive rule ("never serve without coalescing"). */
const PROHIBITION_PREFIX = /\b(never|don['’]?t|do not|must not|cannot|can't|avoid|forbid|prohibit)\b/i;

const CLAUSE_FINITE_AUX_OR_VERB_RE = new RegExp(
  `\\b(?:is|are|was|were|will|would|should|must|can|could|cannot|has|have|had|do|does|did|don['’]?t|doesn['’]?t|didn['’]?t|won['’]?t|shouldn['’]?t|mustn['’]?t|can['’]?t|${DIRECTIVE_BASE_VERBS_SRC}|uses|builds|implements|adds|includes|applies|enables|runs|creates|writes|designs|prefers|chooses|switches|migrates|keeps|enforces|requires|handles|supports|makes|preserves|routes|emits|double[-\\s]charg\\w*)\\b`,
);
const CLAUSE_AUX_OR_3SG_VERB_RE =
  /\b(?:is|are|was|were|will|would|should|must|can|could|cannot|has|have|had|does|did|doesn['’]?t|didn['’]?t|won['’]?t|shouldn['’]?t|mustn['’]?t|can['’]?t|uses|builds|implements|adds|includes|applies|enables|runs|creates|writes|designs|prefers|chooses|switches|migrates|keeps|enforces|requires|handles|supports|makes|preserves|routes|emits|works|fits|holds|matches|constructs|duplicates)\b/;
const DETERMINER_CLAUSE_HEAD_RE = /^(?:the|our|this)\b/i;
const LEADING_NON_DET_RESUME_RE = new RegExp(
  `^(?:${DIRECTIVE_ACTOR_SRC}|it|they|with|which|while|${DIRECTIVE_BASE_VERBS_SRC})\\b|^(?:and|so|then)\\s+(?:${DIRECTIVE_ACTOR_SRC}\\s+)?${DIRECTIVE_BASE_VERBS_SRC}\\b`,
  'i',
);
const MID_PARTICIPIAL_HEAD_RE = new RegExp(
  `^(?:${DIRECTIVE_ACTOR_SRC}|it|they|outputting|using|with|which|while|enforcing|emitting|handling|keeping|preserving|routing|adding|requiring|${DIRECTIVE_BASE_VERBS_SRC})\\b|^(?:and|so|then)\\s+(?:${DIRECTIVE_ACTOR_SRC}\\s+)?(?:${DIRECTIVE_BASE_VERBS_SRC}|using|handling|emitting|enforcing|preserving|routing|adding)\\b`,
  'i',
);
const POSITIVE_CONJUNCTION_RESUME = new RegExp(
  `(?<=\\s)(?=\\b(?:and|but|while|whereas)\\s+(?:(?:we|i|you)\\s+(?:are|am|['’]re|['’]m)\\s+(?:using|building|implementing)|(?:${DIRECTIVE_ACTOR_SRC}\\s+)?${DIRECTIVE_BASE_VERBS_SRC})\\b)`,
  'i',
);

/** Non-recursive comma-segment scanner for contrast clauses (avoids nested-quantifier regex backtracking). */
function findContrastCommaSplit(p: string, isLeadingContrast: boolean, startsWithGerund: boolean): number {
  const commaOffsets: number[] = [];
  for (let i = 0; i < p.length; i++) {
    if (p[i] === ',') commaOffsets.push(i);
  }
  if (commaOffsets.length === 0) return -1;

  const segText = (segIdx: number): string => {
    const start = segIdx === 0 ? 0 : commaOffsets[segIdx - 1] + 1;
    const end = segIdx < commaOffsets.length ? commaOffsets[segIdx] : p.length;
    return p.slice(start, end).trim();
  };

  let listEndSeg = 0;
  for (let s = 1; s <= commaOffsets.length; s++) {
    const seg = segText(s);
    const isFiniteSeg = LEADING_NON_DET_RESUME_RE.test(seg) || CLAUSE_AUX_OR_3SG_VERB_RE.test(seg);
    if (
      /^(?:or|nor)\b/i.test(seg) ||
      (startsWithGerund && /^and\s+[a-z]+ing\b/i.test(seg)) ||
      (s >= 2 && /^and\b/i.test(seg) && !isFiniteSeg)
    ) {
      listEndSeg = s;
      continue;
    }
    if (isFiniteSeg) {
      break;
    }
  }

  const firstCandidateSeg = listEndSeg + 1;
  for (let s = firstCandidateSeg; s <= commaOffsets.length; s++) {
    const seg = segText(s);
    if (!seg) continue;
    if (isLeadingContrast || startsWithGerund) {
      if (LEADING_NON_DET_RESUME_RE.test(seg)) return commaOffsets[s - 1];
      if (!/^(?:or|nor|and)\b/i.test(seg) && CLAUSE_AUX_OR_3SG_VERB_RE.test(seg)) return commaOffsets[s - 1];
    } else {
      if (DETERMINER_CLAUSE_HEAD_RE.test(seg) && CLAUSE_AUX_OR_3SG_VERB_RE.test(seg)) return commaOffsets[s - 1];
      if (MID_PARTICIPIAL_HEAD_RE.test(seg)) {
        if (/^using\b/i.test(seg) && /\b(?:or|nor)\s+[a-z]+ing\b/i.test(seg)) continue;
        return commaOffsets[s - 1];
      }
    }
  }

  if (isLeadingContrast && firstCandidateSeg <= commaOffsets.length) {
    return commaOffsets[firstCandidateSeg - 1];
  }
  return -1;
}

interface Clause {
  raw: string;
  lower: string;
  sentenceIdx: number;
  negatedByContrast: boolean;
  precededByProhibition: boolean;
}

function splitClauses(rawText: string): Clause[] {
  const out: Clause[] = [];
  const pushSubClauses = (text: string, sentenceIdx: number) => {
    let prevProhibition = false;
    for (const sub of text.split(CLAUSE_SPLIT)) {
      const s = sub.trim();
      if (!s) continue;
      const lower = s.toLowerCase();
      out.push({ raw: s, lower, sentenceIdx, negatedByContrast: false, precededByProhibition: prevProhibition });
      prevProhibition = PROHIBITION_PREFIX.test(lower);
    }
  };
  let sentenceIdx = 0;
  for (const sentence of splitSentences(rawText)) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    const currentSentence = sentenceIdx++;
    const contrastParts = trimmed.split(CONTRAST_SPLIT);
    contrastParts.forEach((part, idx) => {
      const p = part.trim();
      if (!p) return;
      if (idx === 0) {
        pushSubClauses(p, currentSentence);
        return;
      }
      // "Instead of A, B, or C, we use D", "X rather than Y, enforce Z", or "Use A instead of B and implement C":
      // resume positive polarity at the earliest subject/verb comma or affirmative directive conjunction.
      const isLeadingContrast = contrastParts[0].trim() === '';
      const startsWithGerund = /^[a-z]+ing\b/i.test(p);
      const effectiveCommaIdx = findContrastCommaSplit(p, isLeadingContrast, startsWithGerund);
      const conjResumeIdx = p.search(POSITIVE_CONJUNCTION_RESUME);
      let splitIdx = -1;
      let skipComma = false;
      if (effectiveCommaIdx >= 0 && (conjResumeIdx < 0 || effectiveCommaIdx <= conjResumeIdx)) {
        splitIdx = effectiveCommaIdx;
        skipComma = true;
      } else if (conjResumeIdx >= 0) {
        splitIdx = conjResumeIdx;
      }
      if (splitIdx >= 0) {
        const negHead = p.slice(0, splitIdx).trim();
        const posTail = p.slice(skipComma ? splitIdx + 1 : splitIdx).trim();
        if (negHead) out.push({ raw: negHead, lower: negHead.toLowerCase(), sentenceIdx: currentSentence, negatedByContrast: true, precededByProhibition: false });
        if (posTail) pushSubClauses(posTail, currentSentence);
        return;
      }
      out.push({ raw: p, lower: p.toLowerCase(), sentenceIdx: currentSentence, negatedByContrast: true, precededByProhibition: false });
    });
  }
  return out;
}

/** True when `re` matches in at least one clause that does not negate it. */
function affirmed(
  re: RegExp,
  clauses: readonly Clause[],
  negation: RegExp | null = NEGATION,
  unlessSentenceAffirms?: RegExp,
): string | null {
  for (const c of clauses) {
    if (c.negatedByContrast) continue;
    if (!re.test(c.lower)) continue;
    if (
      unlessSentenceAffirms &&
      clauses.some((sc) => {
        if (sc.sentenceIdx !== c.sentenceIdx || sc.negatedByContrast) return false;
        const cleaned = stripLoopConditionNot(sc.lower);
        return !NEGATION.test(cleaned) && !SIGNATURE_NEGATION.test(cleaned) && unlessSentenceAffirms.test(sc.lower);
      })
    ) {
      continue;
    }
    if (negation === null && c.precededByProhibition && /^(?:without|no|lacking|with\s+no)\b/i.test(c.lower)) continue;
    if (negation && negation.test(stripLoopConditionNot(c.lower))) continue;
    return c.lower;
  }
  return null;
}

/** Per term: canonical names first, then aliases, each with its stemmed token sequence (built lazily on first sharpenSpec). */
let cachedTriggerPhrasesByDoc: PhraseEntry[][] | undefined;
function getTriggerPhrasesByDoc(): PhraseEntry[][] {
  if (!cachedTriggerPhrasesByDoc) {
    const out: PhraseEntry[][] = Array.from({ length: TERMS.length }, () => []);
    for (const p of getPhrases()) if (p.kind === 0 && p.seq.length > 1) out[p.doc].push(p);
    cachedTriggerPhrasesByDoc = out;
  }
  return cachedTriggerPhrasesByDoc;
}

type MentionEntry = {
  p: string;
  lower: string;
  seq: string[];
  strong: boolean;
  acronymRe?: RegExp;
  lowerWordRe?: RegExp;
  contextCueRe?: RegExp;
  syntaxRe?: RegExp;
};
let cachedMentionPhrases: MentionEntry[][] | undefined;
function getMentionPhrases(): MentionEntry[][] {
  if (!cachedMentionPhrases) {
    cachedMentionPhrases = TERMS.map((t) => {
      const canonical = [t.term, t.slug, t.slug.replace(/-/g, ' ')];
      return [...canonical, ...t.aka].map((p) => {
        const seq = stemmedSeq(p);
        const strong = canonical.includes(p);
        const guard = strong ? undefined : acronymGuard(p, seq.length);
        const syntaxRe = strong ? undefined : syntaxAliasGuard(p, seq.length);
        return { p, lower: p.toLowerCase(), seq, strong, ...(guard ?? {}), ...(syntaxRe ? { syntaxRe } : {}) };
      });
    });
  }
  return cachedMentionPhrases;
}

function mentionEvidence(
  termIndex_: number,
  rawText: string,
  lowerText: string,
  seq: string[],
  seqSet: ReadonlySet<string>,
): { evidence: string; strong: boolean } | null {
  for (const m of getMentionPhrases()[termIndex_]) {
    if (m.syntaxRe) {
      if (m.syntaxRe.test(rawText)) return { evidence: `mentions "${m.p}"`, strong: m.strong };
      continue;
    }
    if (m.acronymRe) {
      if (matchesAcronymGuard(rawText, m)) return { evidence: `mentions "${m.p}"`, strong: m.strong };
      continue;
    }
    // Short aliases (e.g. "RAG", "CDC") must match as whole tokens, longer ones as phrases.
    if (
      (m.lower.length > 6 && lowerText.includes(m.lower)) ||
      (m.seq.length > 0 && seqSet.has(m.seq[0]) && containsPhrase(seq, m.seq))
    ) {
      return { evidence: `mentions "${m.p}"`, strong: m.strong };
    }
  }
  return null;
}

/**
 * Deterministic spec audit. Detects terms already named (negation-aware), trigger phrases,
 * anti-pattern signatures and curated concept rules (src/data/auditRules.ts); reports missing
 * precision terms, anti-pattern risks and missing companions, capped at `maxFindings` in priority
 * order (critical missing → anti-patterns → recommended missing → companions).
 */
export function sharpenSpec(draftSpec: string, opts: { focusDomain?: DomainSlug; maxFindings?: number; origin?: string } = {}): SharpenResult {
  const text = draftSpec.toLowerCase();
  const maxFindings = Math.min(20, Math.max(1, Math.floor(opts.maxFindings ?? 8)));

  // Mentions inside a negated clause ("no lookback yet", "instead of walk-forward") or problem-report
  // clause ("causes layout thrashing", "has a cache stampede") don't count as mitigation coverage.
  const clauses = splitClauses(draftSpec);
  const affirmedClauses = clauses.filter(
    (c) => !c.negatedByContrast && !NEGATION.test(stripLoopConditionNot(c.lower)) && !PROBLEM_FRAME.test(c.lower),
  );
  const affirmedRawText = affirmedClauses.map((c) => c.raw).join(' ');
  const affirmedText = affirmedClauses.map((c) => c.lower).join(' ');
  const affirmedSeq = stemmedSeq(affirmedText);
  const affirmedTokSet = new Set(affirmedSeq);
  const covered = new Map<string, Mention>();
  for (const [i, t] of TERMS.entries()) {
    const ev = mentionEvidence(i, affirmedRawText, affirmedText, affirmedSeq, affirmedTokSet);
    if (ev) covered.set(t.slug, { slug: t.slug, term: t.term, ...ev });
  }

  const matchedTerms: SharpenResult['matchedTerms'] = [];
  for (const [i, t] of TERMS.entries()) {
    const phrases: string[] = [];
    for (const p of getTriggerPhrasesByDoc()[i]) {
      if (p.seq.length > 0 && affirmedTokSet.has(p.seq[0]) && containsPhrase(affirmedSeq, p.seq)) {
        phrases.push(p.phrase);
        if (phrases.length >= 4) break;
      }
    }
    if (phrases.length) matchedTerms.push({ slug: t.slug, term: t.term, phrases });
  }

  const canonicallyNamed = new Set<string>(
    [...covered.values()].filter((c) => c.strong).map((c) => c.slug),
  );
  const missing = new Map<string, MissingTerm & { order: number }>();
  const concepts: string[] = [];
  const detectedRuleIds = new Set<string>();
  AUDIT_RULES.forEach((rule, ruleIdx) => {
    const hit = rule.when.find((re) => re.test(text));
    if (!hit) return;
    concepts.push(rule.concept);
    detectedRuleIds.add(rule.id);
    rule.requires.forEach((req, reqIdx) => {
      const t = getTerm(req.slug);
      if (!t) throw new Error(`auditRules references unknown slug ${req.slug}`);
      // Naming the term canonically counts as covering it; a broad alias ("RAG") or another
      // rule's different coveredBy check does not skip this rule's specific requirement.
      if (canonicallyNamed.has(t.slug)) return;
      const evidence = req.coveredBy.find((re) => affirmed(re, clauses));
      if (evidence) {
        if (!missing.has(t.slug)) {
          covered.set(t.slug, { slug: t.slug, term: t.term, evidence: `matches ${String(evidence)}`, strong: true });
        }
        return;
      }
      covered.delete(t.slug);
      const existing = missing.get(t.slug);
      if (existing) {
        if (!existing.triggeredBy.includes(rule.concept)) existing.triggeredBy.push(rule.concept);
        if (req.severity === 'critical') existing.severity = 'critical';
        return;
      }
      missing.set(t.slug, {
        slug: t.slug,
        term: t.term,
        domain: t.domain,
        severity: req.severity,
        triggeredBy: [rule.concept],
        riskIfOmitted: req.riskIfOmitted,
        constraintToAdd: req.constraintToAdd,
        url: termUrl(t.slug, opts.origin),
        order: ruleIdx * 100 + reqIdx,
      });
    });
  });

  const antiPatternFindings: AntiPatternFinding[] = [];
  for (const sig of ANTI_PATTERN_SIGNATURES) {
    const t = getTerm(sig.slug);
    if (!t) throw new Error(`ANTI_PATTERN_SIGNATURES references unknown slug ${sig.slug}`);
    if (antiPatternFindings.some((f) => f.slug === t.slug)) continue;
    if (sig.requiresAnyRule && !sig.requiresAnyRule.some((id) => detectedRuleIds.has(id))) continue;
    const clause = affirmed(sig.pattern, clauses, sig.ignoreNegation ? null : SIGNATURE_NEGATION, sig.unlessSentenceAffirms);
    if (!clause) continue;
    antiPatternFindings.push({ slug: t.slug, term: t.term, evidence: clause.length > 160 ? `${clause.slice(0, 157)}…` : clause, risk: sig.risk, fix: sig.fix, url: termUrl(t.slug, opts.origin) });
  }

  // Companions: a term the draft relies on (strongly named, or matched by trigger phrases) whose
  // companions are neither covered nor already reported missing.
  const relied = [...new Set([...[...covered.values()].filter((c) => c.strong).map((c) => c.slug), ...matchedTerms.map((m) => m.slug)])];
  const missingCompanions: MissingCompanion[] = [];
  for (const slug of relied) {
    const t = getTerm(slug)!;
    for (const c of t.companionTerms) {
      const ct = getTerm(c);
      if (!ct || covered.has(c) || missing.has(c) || missingCompanions.some((m) => m.slug === c)) continue;
      missingCompanions.push({ slug: c, term: ct.term, companionOf: slug, why: `${t.term} is rarely safe without ${ct.term}: ${ct.short}`, url: termUrl(c, opts.origin) });
    }
  }

  const focus = opts.focusDomain ?? null;
  const missingAll = [...missing.values()]
    .sort(
      (a, b) =>
        Number(b.domain === focus) - Number(a.domain === focus) ||
        Number(b.severity === 'critical') - Number(a.severity === 'critical') ||
        a.order - b.order,
    )
    .map(({ order: _order, ...m }) => m);

  // Allocate the finding budget in priority order.
  const totalFindings = missingAll.length + antiPatternFindings.length + missingCompanions.length;
  let budget = maxFindings;
  const take = <T,>(list: T[]) => {
    const out = list.slice(0, Math.max(0, budget));
    budget -= out.length;
    return out;
  };
  const critical = take(missingAll.filter((m) => m.severity === 'critical'));
  const antiOut = take(antiPatternFindings);
  const recommended = take(missingAll.filter((m) => m.severity !== 'critical'));
  const companionsOut = take(missingCompanions);
  const missingList = missingAll.filter((m) => critical.includes(m) || recommended.includes(m));

  const criteria = new Map<string, string>();
  for (const rule of AUDIT_RULES) for (const req of rule.requires) if (missing.has(req.slug)) criteria.set(req.slug, req.acceptanceCriterion);

  const lines = [
    ...missingList.map((m) => `- [ ] **${m.term}** (\`${m.slug}\`, ${m.severity}): ${m.constraintToAdd} — _Done when:_ ${criteria.get(m.slug)}`),
    ...antiOut.map((f) => `- [ ] **Anti-pattern · ${f.term}** (\`${f.slug}\`): ${f.fix} — _Found:_ "${f.evidence}"`),
    ...companionsOut.map((c) => `- [ ] **${c.term}** (\`${c.slug}\`, companion of \`${c.companionOf}\`): name how the design handles it.`),
  ];
  const checklist = lines.length
    ? [`### Hardening checks to add (${BRAND.name} audit_spec)`, ...lines, ...(totalFindings > lines.length ? [`_${totalFindings - lines.length} more finding(s) omitted (maxFindings = ${maxFindings})._`] : [])].join('\n')
    : concepts.length
      ? `### ${BRAND.name} audit_spec\nAll precision terms required by the detected concepts (${concepts.join(', ')}) are already covered.`
      : `### ${BRAND.name} audit_spec\nNo auditable data/AI concepts detected. Name the tables, joins, pipelines, models, APIs, UI flows or rollout plans involved and re-run.`;

  return {
    coveredTerms: [...covered.values()].map(({ strong: _strong, ...c }) => c),
    matchedTerms,
    missingCriticalTerms: missingList,
    antiPatternFindings: antiOut,
    missingCompanions: companionsOut,
    sharpenedChecklist: checklist,
    detectedConcepts: concepts,
    focusDomain: focus,
    totalFindings,
    truncated: totalFindings > maxFindings,
    engine: 'deterministic: negation-aware term mentions, trigger phrases, anti-pattern signatures, concept→requirement rules (src/data/auditRules.ts), companion terms; no LLM',
  };
}

export { buildPrompt, type PromptMode } from './prompt';

// ───────────────────────────── Schema.org JSON-LD ─────────────────────────────

const setName = () => BRAND.name;
const creator = () => ({ '@type': 'Person', name: BRAND.author.name, url: BRAND.author.url });

export function definedTermSetJsonLd(origin?: string) {
  const u = originUrls(origin);
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${u.origin}/#lexicon`,
    name: setName(),
    description: BRAND.description,
    url: `${u.origin}/`,
    inLanguage: 'en',
    creator: creator(),
    // Slim nodes (name, code, url): every term stays listed, while full descriptions live on each
    // /terms/:slug page's own DefinedTerm — keeps homepage SSR far under the 150 KB gzip budget.
    hasDefinedTerm: TERMS.map((t) => slimTermNode(t, origin)),
  };
}

function slimTermNode(t: LexiconTerm, origin: string | undefined) {
  const u = originUrls(origin);
  return { '@type': 'DefinedTerm', '@id': `${u.term(t.slug)}#term`, name: t.term, termCode: t.slug, url: u.term(t.slug) };
}

/** One DefinedTermSet per domain (/domains/:slug), nested in the lexicon-wide set. */
export function domainTermSetJsonLd(d: Domain, origin?: string) {
  const u = originUrls(origin);
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${u.origin}/domains/${d.id}#set`,
    name: `${d.name} — ${BRAND.name}`,
    description: d.description,
    url: `${u.origin}/domains/${d.id}`,
    inLanguage: 'en',
    creator: creator(),
    isPartOf: { '@type': 'DefinedTermSet', '@id': `${u.origin}/#lexicon`, name: setName(), url: `${u.origin}/` },
    hasDefinedTerm: termsInDomain(d.id).map((t) => definedTermNode(t, origin, false)),
  };
}

function definedTermNode(t: LexiconTerm, origin: string | undefined, withContext: boolean) {
  const u = originUrls(origin);
  return {
    ...(withContext ? { '@context': 'https://schema.org' } : {}),
    '@type': 'DefinedTerm',
    '@id': `${u.term(t.slug)}#term`,
    name: t.term,
    alternateName: t.aka,
    termCode: t.slug,
    description: t.definition,
    url: u.term(t.slug),
    inDefinedTermSet: withContext
      ? { '@type': 'DefinedTermSet', '@id': `${u.origin}/#lexicon`, name: setName(), url: `${u.origin}/` }
      : `${u.origin}/#lexicon`,
  };
}

export function definedTermJsonLd(t: LexiconTerm, origin?: string) {
  return definedTermNode(t, origin, true);
}

/** Serialize JSON for a <script type="application/ld+json"> block (escapes </script>). */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

// ───────────────────────────── SKILL.md ─────────────────────────────

/** The verbatim spec §4 SKILL.md; previews get their own origin so the links self-reference. */
export function buildSkillMd(origin?: string): string {
  const u = originUrls(origin);
  return SKILL_MD_TEMPLATE.split(SKILL_MD_PRODUCTION_ORIGIN).join(u.origin);
}

// ───────────────────────────── CLI ─────────────────────────────

export function buildCliScript(origin?: string): string {
  return renderCliScript(originUrls(origin).origin);
}

/** Canonical aliases for the renamed MCP/CLI tools (`ground_prompt`, `audit_spec`). */
export const groundPrompt = reframeRequest;
export const auditSpec = sharpenSpec;

export { TERMS, DOMAINS, getTerm, resolveSlug };
