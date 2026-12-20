import { BRAND, originUrls } from '../config/brand';
import { DOMAINS, getDomain } from '../data/domains';
import { TERMS, getTerm, promptAvoid, promptRule, resolveSlug, termIndex, termsInDomain } from '../data/terms';
import { getVoice } from '../data/voices';
import { ANTI_PATTERN_SIGNATURES, AUDIT_RULES, type Severity } from '../data/auditRules';
import type { Domain, DomainSlug, LexiconTerm, VoiceId } from '../data/types';
import { ARCHETYPE_LABELS } from '../components/demos/labels';
import { getLexiconIndex } from '../generated/lexiconIndex';
import type { ServerIndex } from './search/compile';
import { SKILL_MD_PRODUCTION_ORIGIN, SKILL_MD_TEMPLATE } from '../content/skillMd';
import { bm25f, hydrateIndex, matchReason, namesFor, parseQuery, searchIndex, synonymHits } from './search/engine';
import { STOPWORDS, containsPhrase, levenshtein, stem, stemmedSeq } from './search/text';
import { renderCliScript } from './cliSource';

// ───────────────────────────── Precompiled index (build time) ─────────────────────────────

type PhraseEntry = { doc: number; kind: 0 | 1; seq: string[]; phrase: string; acronymRe?: RegExp };
let cachedIndex: ReturnType<typeof hydrateIndex<ServerIndex>> | undefined;
let cachedNames: ReturnType<typeof namesFor> | undefined;
let cachedPhrases: PhraseEntry[] | undefined;

/** Short English words / code identifiers that collide with uppercase acronyms (DiD, LATE, STR, ATE, MinT, etc.). */
const AMBIGUOUS_SHORT_ACRONYMS = new Set(['did', 'late', 'ate', 'str', 'iv', 'dd', 'mint', 'cup', 'ped', 'rop']);

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function acronymGuardRegex(phrase: string, seqLen: number): RegExp | undefined {
  if (seqLen !== 1 || !/[A-Z]/.test(phrase)) return undefined;
  const lower = phrase.toLowerCase();
  if (!STOPWORDS.has(lower) && !AMBIGUOUS_SHORT_ACRONYMS.has(lower) && !(lower.length <= 2 && /^[a-z]+$/.test(lower))) {
    return undefined;
  }
  const upper = phrase.toUpperCase();
  const alts = upper === phrase ? escapeRegex(phrase) : `${escapeRegex(phrase)}|${escapeRegex(upper)}`;
  return new RegExp(`(?<![A-Za-z0-9_])(?:${alts})(?![A-Za-z0-9_])`);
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
    const acronymRe = kind === 1 ? acronymGuardRegex(phrase, seq.length) : undefined;
    return { doc, kind, seq, phrase, acronymRe };
  }));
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

const W_TRIGGER = 4;
const W_AKA = 3;
const W_SYNONYM = 5;
const W_BM25 = 1;
const W_COMPANION = 1.5;
/** Each extra pick from an already-represented domain keeps this share of its score. */
const DOMAIN_DIVERSITY = 0.8;

/**
 * Deterministic request → vocabulary mapping. Scores every term with curated trigger phrases
 * (×4), aliases (×3) and the symptom map (×5), adds BM25F relevance over the precompiled index,
 * boosts companions of the top hits, then picks `maxTerms` greedily with a per-domain decay so
 * a cross-domain request gets cross-domain terms. Ties break on catalog order.
 */
export function reframeRequest(request: string, opts: { maxTerms?: number; origin?: string } = {}): ReframeResult {
  const maxTerms = Math.min(12, Math.max(3, Math.floor(opts.maxTerms ?? 6)));
  const seq = stemmedSeq(request);
  const q = parseQuery(request);
  const idx = getSearchIndex();
  const bm = bm25f(idx, [...new Set(q.words.map(stem))].map((tok) => ({ tok, weight: 1 })));
  const syn = synonymHits(idx, seq);
  const scored = TERMS.map((t, i) => ({ t, i, s: W_BM25 * (bm.get(i)?.score ?? 0), matched: [] as string[] }));
  for (const p of getPhrases()) {
    if (p.acronymRe ? !p.acronymRe.test(request) : !containsPhrase(seq, p.seq)) continue;
    const x = scored[p.doc];
    x.s += (p.kind === 0 ? W_TRIGGER : W_AKA) * (p.seq.length > 1 ? 1.25 : 1);
    const label = p.kind === 0 ? p.phrase : p.phrase.toLowerCase();
    if (!x.matched.includes(label)) x.matched.push(label);
  }
  for (const [doc, phrase] of syn) {
    scored[doc].s += W_SYNONYM;
    if (!scored[doc].matched.includes(phrase)) scored[doc].matched.push(phrase);
  }

  // Only terms with at least one curated phrase / alias / symptom hit are eligible; BM25 alone is
  // too noisy to recommend a term but still ranks among eligible ones.
  const primary = scored.filter((x) => x.matched.length > 0).sort((a, b) => b.s - a.s || a.i - b.i);
  for (const top of primary.slice(0, 3)) {
    for (const c of top.t.companionTerms) {
      const target = scored[termIndex(c)];
      if (!target) continue; // planned companion, not live yet
      if (target.matched.length && !target.matched[0].startsWith('companion of')) {
        target.s += W_COMPANION;
      } else {
        // A companion-only term ranks just below the term that pulled it in, never above it.
        if (!target.matched.length) target.matched.push(`companion of ${top.t.slug}`);
        target.s = Math.min(target.s + W_COMPANION, top.s * 0.9);
      }
    }
  }
  const pool = scored.filter((x) => x.matched.length > 0).sort((a, b) => b.s - a.s || a.i - b.i);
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
    engine: 'deterministic: trigger phrases ×4, aliases ×3, symptom map ×5, precompiled BM25F ×1, companion boost, domain diversification; no LLM',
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
  return 'Before implementing, state the key definitions, constraints, and validation plan you will use.';
}

function buildReframeScaffold(request: string, terms: LexiconTerm[], origin?: string): string {
  const u = originUrls(origin);
  if (!terms.length) {
    return [
      `## Reframed request`,
      `> ${request.trim()}`,
      '',
      `No ${BRAND.name} term matched this request. Name the data entities, metrics, pipelines, models or agent behaviors involved, or browse ${u.termsJson} / call \`search_terms\` on ${u.mcp}.`,
    ].join('\n');
  }
  return [
    `## Reframed request`,
    `> ${request.trim()}`,
    '',
    `Build this using precise ${BRAND.name} vocabulary (${u.origin}). Treat each line as a hard constraint:`,
    '',
    ...terms.map((t, i) => `${i + 1}. **${t.term}** (\`${t.slug}\`): ${t.short}\n   - Avoid: ${promptAvoid(t)}`),
    '',
    `### Acceptance criteria`,
    ...terms.map((t) => `- [ ] **${t.term}** (\`${t.slug}\`): ${promptRule(t)}`),
    '',
    `${scaffoldFooter(request, terms)} Look up details with \`get_term\` on ${u.mcp} or GET ${u.termsJson}.`,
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
  /\b(no|not|never|without|lack|lacks|lacking|missing|skip|skipped|skipping|defer|deferred|tbd|out of scope|n\/a|omit|omitted|don['’]?t|doesn['’]?t|didn['’]?t|won['’]?t|will not|haven['’]?t|hasn['’]?t|aren['’]?t|isn['’]?t|none)\b/i;
/** Broader negation for anti-pattern signatures ("never use SELECT DISTINCT" is not a finding). */
const SIGNATURE_NEGATION =
  /\b(not|never|avoid|avoids|avoiding|don['’]?t|do not|doesn['’]?t|does not|no longer|without using)\b/i;

const splitSentences = (text: string) => text.split(/(?<=[.!?;\n])\s+/);
const CONTRAST_SPLIT = /\b(?:instead of|rather than)\b/i;
const CLAUSE_SPLIT =
  /(?=\b(?:and|but|while|whereas)\s+(?:no|not|never|without|lack|lacks|lacking|missing|avoid|avoids|avoiding|don['’]?t|doesn['’]?t|didn['’]?t|won['’]?t|will not|haven['’]?t|hasn['’]?t|aren['’]?t|isn['’]?t|use|using|we|it|they|i|pre-?aggregat\w*)\b|\b(?:without|lacking|with\s+no)\b|,\s+(?:no|not|never|without|lack|lacks|lacking|missing|don['’]?t|doesn['’]?t|didn['’]?t|won['’]?t|will not)\b)/i;

/** Mask loop-condition syntax like `while(not done)` so it is not misread as English sentence negation. */
const stripLoopConditionNot = (s: string) => s.replace(/\bwhile\s*\(?\s*not\s+\w+\)?/gi, 'while(cond)');

interface Clause {
  raw: string;
  lower: string;
  negatedByContrast: boolean;
}

function splitClauses(rawText: string): Clause[] {
  const out: Clause[] = [];
  const pushSubClauses = (text: string) => {
    for (const sub of text.split(CLAUSE_SPLIT)) {
      const s = sub.trim();
      if (s) out.push({ raw: s, lower: s.toLowerCase(), negatedByContrast: false });
    }
  };
  for (const sentence of splitSentences(rawText)) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    const contrastParts = trimmed.split(CONTRAST_SPLIT);
    contrastParts.forEach((part, idx) => {
      const p = part.trim();
      if (!p) return;
      if (idx === 0) {
        pushSubClauses(p);
        return;
      }
      // "Instead of X, we use Y" or "X rather than Y, outputting Z": only X/Y before the follow-on clause is contrast-negated.
      const commaIdx =
        contrastParts[0].trim() === ''
          ? p.indexOf(',')
          : p.search(/,\s+(?=(?:we|it|they|i|our|the|this|outputting|using|with|which|while|and\s+we)\b)/i);
      if (commaIdx >= 0) {
        const negHead = p.slice(0, commaIdx).trim();
        const posTail = p.slice(commaIdx + 1).trim();
        if (negHead) out.push({ raw: negHead, lower: negHead.toLowerCase(), negatedByContrast: true });
        if (posTail) pushSubClauses(posTail);
        return;
      }
      out.push({ raw: p, lower: p.toLowerCase(), negatedByContrast: true });
    });
  }
  return out;
}

/** True when `re` matches in at least one clause that does not negate it. */
function affirmed(re: RegExp, clauses: readonly Clause[], negation: RegExp | null = NEGATION): string | null {
  for (const c of clauses) {
    if (negation && c.negatedByContrast) continue;
    if (!re.test(c.lower)) continue;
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

type MentionEntry = { p: string; lower: string; seq: string[]; strong: boolean; acronymRe?: RegExp };
let cachedMentionPhrases: MentionEntry[][] | undefined;
function getMentionPhrases(): MentionEntry[][] {
  if (!cachedMentionPhrases) {
    cachedMentionPhrases = TERMS.map((t) => {
      const canonical = [t.term, t.slug, t.slug.replace(/-/g, ' ')];
      return [...canonical, ...t.aka].map((p) => {
        const seq = stemmedSeq(p);
        const strong = canonical.includes(p);
        const acronymRe = strong ? undefined : acronymGuardRegex(p, seq.length);
        return { p, lower: p.toLowerCase(), seq, strong, acronymRe };
      });
    });
  }
  return cachedMentionPhrases;
}

function mentionEvidence(termIndex_: number, rawText: string, lowerText: string, seq: string[]): { evidence: string; strong: boolean } | null {
  for (const m of getMentionPhrases()[termIndex_]) {
    if (m.acronymRe) {
      if (m.acronymRe.test(rawText)) return { evidence: `mentions "${m.p}"`, strong: m.strong };
      continue;
    }
    // Short aliases (e.g. "RAG", "CDC") must match as whole tokens, longer ones as phrases.
    if ((m.lower.length > 6 && lowerText.includes(m.lower)) || containsPhrase(seq, m.seq)) return { evidence: `mentions "${m.p}"`, strong: m.strong };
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

  // Mentions inside a negated clause ("no lookback yet", "instead of walk-forward") don't count as coverage.
  const clauses = splitClauses(draftSpec);
  const affirmedClauses = clauses.filter((c) => !c.negatedByContrast && !NEGATION.test(stripLoopConditionNot(c.lower)));
  const affirmedRawText = affirmedClauses.map((c) => c.raw).join(' ');
  const affirmedText = affirmedClauses.map((c) => c.lower).join(' ');
  const affirmedSeq = stemmedSeq(affirmedText);
  const covered = new Map<string, Mention>();
  for (const [i, t] of TERMS.entries()) {
    const ev = mentionEvidence(i, affirmedRawText, affirmedText, affirmedSeq);
    if (ev) covered.set(t.slug, { slug: t.slug, term: t.term, ...ev });
  }

  const matchedTerms: SharpenResult['matchedTerms'] = [];
  for (const [i, t] of TERMS.entries()) {
    const phrases: string[] = [];
    for (const p of getTriggerPhrasesByDoc()[i]) {
      if (containsPhrase(affirmedSeq, p.seq)) {
        phrases.push(p.phrase);
        if (phrases.length >= 4) break;
      }
    }
    if (phrases.length) matchedTerms.push({ slug: t.slug, term: t.term, phrases });
  }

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
      // Naming the term canonically counts as covering it; a broad alias ("RAG") does not —
      // the draft must show the specific constraint (coveredBy) instead.
      if (covered.get(t.slug)?.strong) return;
      const evidence = req.coveredBy.find((re) => affirmed(re, clauses));
      if (evidence) {
        covered.set(t.slug, { slug: t.slug, term: t.term, evidence: `matches ${String(evidence)}`, strong: true });
        missing.delete(t.slug);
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
    if (sig.requiresAnyRule && !sig.requiresAnyRule.some((id) => detectedRuleIds.has(id))) continue;
    const clause = affirmed(sig.pattern, clauses, sig.ignoreNegation ? null : SIGNATURE_NEGATION);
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
    ? [`### Hardening checks to add (${BRAND.name} sharpen_spec)`, ...lines, ...(totalFindings > lines.length ? [`_${totalFindings - lines.length} more finding(s) omitted (maxFindings = ${maxFindings})._`] : [])].join('\n')
    : concepts.length
      ? `### ${BRAND.name} sharpen_spec\nAll precision terms required by the detected concepts (${concepts.join(', ')}) are already covered.`
      : `### ${BRAND.name} sharpen_spec\nNo auditable data/AI concepts detected. Name the tables, joins, pipelines, models or agent tools involved and re-run.`;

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

export { TERMS, DOMAINS, getTerm, resolveSlug };
