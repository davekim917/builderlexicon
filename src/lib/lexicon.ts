import { BRAND, originUrls } from '../config/brand';
import { DOMAINS, getDomain } from '../data/domains';
import { TERMS, getTerm, resolveSlug, termsInDomain } from '../data/terms';
import { AUDIT_RULES, type Severity } from '../data/auditRules';
import type { DomainId, Term } from '../data/types';
import { CLI_SOURCE } from './cliSource';

// ───────────────────────────── Text normalisation ─────────────────────────────

const STOPWORDS = new Set(
  (
    'a an the and or but of to in on for with by from at as is are was were be been being it its this that these those ' +
    'we our us you your i me my they them their he she his her not no so if then than into onto over under about ' +
    'can could should would will just also very more most some any all each every per via how what which who when where why ' +
    'do does did done make makes made build builds building want need get gets use using used help please let lets'
  ).split(' '),
);

/** Lower-case, strip punctuation (keeps / _ - inside tokens), collapse whitespace. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9/_\-^@%+.\s]/g, ' ')
    .replace(/(^|\s)[-.]+|[-.]+(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Tiny deterministic suffix stemmer — enough to match cancel/cancels/canceled, forecast/forecasting. */
export function stem(token: string): string {
  let t = token;
  if (t.length > 5 && t.endsWith('ing')) t = t.slice(0, -3);
  else if (t.length > 5 && t.endsWith('ied')) t = t.slice(0, -3) + 'y';
  else if (t.length > 4 && t.endsWith('ed')) t = t.slice(0, -2);
  else if (t.length > 4 && t.endsWith('ies')) t = t.slice(0, -3) + 'y';
  else if (t.length > 3 && t.endsWith('es') && /(ss|x|ch|sh)es$/.test(t)) t = t.slice(0, -2);
  else if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss') && !t.endsWith('us') && !t.endsWith('is')) t = t.slice(0, -1);
  if (t.length > 4 && t.endsWith('ll')) t = t.slice(0, -1); // cancell → cancel
  return t;
}

export function tokens(text: string): string[] {
  return normalize(text).split(' ').filter(Boolean);
}

export function contentTokens(text: string): string[] {
  return tokens(text)
    .filter((t) => !STOPWORDS.has(t) && t.length > 1)
    .map(stem);
}

function stemmedSeq(text: string): string[] {
  return tokens(text).map(stem);
}

/** True when `phrase` appears as a contiguous stemmed token sequence inside `haystack`. */
function containsPhrase(haystack: string[], phrase: string[]): boolean {
  if (!phrase.length || phrase.length > haystack.length) return false;
  outer: for (let i = 0; i <= haystack.length - phrase.length; i++) {
    for (let j = 0; j < phrase.length; j++) if (haystack[i + j] !== phrase[j]) continue outer;
    return true;
  }
  return false;
}

// ───────────────────────────── BM25 index (built once) ─────────────────────────────

interface FieldIndex {
  tf: Map<string, number>[];
  len: number[];
  avgLen: number;
  df: Map<string, number>;
}

function buildIndex(texts: string[]): FieldIndex {
  const tf: Map<string, number>[] = [];
  const len: number[] = [];
  const df = new Map<string, number>();
  for (const text of texts) {
    const toks = contentTokens(text);
    const m = new Map<string, number>();
    for (const t of toks) m.set(t, (m.get(t) ?? 0) + 1);
    for (const t of m.keys()) df.set(t, (df.get(t) ?? 0) + 1);
    tf.push(m);
    len.push(toks.length);
  }
  const avgLen = len.reduce((a, b) => a + b, 0) / Math.max(1, len.length);
  return { tf, len, avgLen, df };
}

function bm25(index: FieldIndex, doc: number, queryTokens: string[]): number {
  const k1 = 1.2;
  const b = 0.75;
  const N = index.tf.length;
  let score = 0;
  for (const q of new Set(queryTokens)) {
    const f = index.tf[doc].get(q);
    if (!f) continue;
    const n = index.df.get(q) ?? 0;
    const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
    score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * index.len[doc]) / index.avgLen)));
  }
  return score;
}

const DEF_INDEX = buildIndex(TERMS.map((t) => `${t.definition} ${t.implementationNotes.join(' ')} ${t.typicalValues.join(' ')}`));
const ANTI_INDEX = buildIndex(TERMS.map((t) => t.antiPatterns.join(' ')));

const TRIGGER_SEQS = TERMS.map((t) => t.triggerPhrases.map((p) => ({ phrase: p, seq: stemmedSeq(p) })));
const AKA_SEQS = TERMS.map((t) =>
  [t.term, ...t.aka, t.slug, t.slug.replace(/-/g, ' ')].map((p) => ({ phrase: p, seq: stemmedSeq(p) })),
);

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

// ───────────────────────────── Search (UI + API + MCP) ─────────────────────────────

export interface SearchHit {
  term: Term;
  score: number;
  matchReason: string;
}

const fieldTokens = (text: string) => normalize(text).split(/[^a-z0-9]+/).filter(Boolean);
const SEARCH_FIELDS = TERMS.map((t) => {
  const f = {
    name: `${t.term} ${t.slug}`,
    aka: t.aka.join(' '),
    trig: t.triggerPhrases.join(' '),
    short: `${t.short} ${t.definition}`,
    anti: t.antiPatterns.join(' '),
    notes: `${t.implementationNotes.join(' ')} ${t.typicalValues.join(' ')}`,
  };
  const tok = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, fieldTokens(v)])) as Record<keyof typeof f, string[]>;
  return { tok, stems: Object.fromEntries(Object.entries(tok).map(([k, v]) => [k, new Set(v.map(stem))])) as Record<keyof typeof f, Set<string>>, nameText: normalize(f.name), akaText: normalize(f.aka) };
});

const FIELD_WEIGHTS = [
  ['name', 10, 'name'],
  ['aka', 8, 'alias'],
  ['trig', 6, 'symptom phrase'],
  ['short', 4, 'definition'],
  ['anti', 3, 'anti-pattern'],
  ['notes', 2, 'implementation notes'],
] as const;

/**
 * Instant, deterministic search over term name, slug, aliases, definition, anti-patterns,
 * trigger phrases and notes. Query words match whole (stemmed) words; only the last word —
 * the one being typed — also matches as a prefix ("fano" → fanout), so "late" never hits
 * "later" and "events" never hits "prevent". Ranking: name > alias > trigger phrase >
 * definition > anti-pattern > notes; ties break on catalog order so results are stable.
 */
export function searchTerms(query: string, opts: { domain?: DomainId; limit?: number } = {}): SearchHit[] {
  const q = normalize(query);
  const pool = opts.domain ? TERMS.filter((t) => t.domain === opts.domain) : TERMS;
  // Truly empty query → whole catalog; a non-empty query with no searchable characters → no hits.
  if (!q) return query.trim() ? [] : pool.slice(0, opts.limit ?? pool.length).map((term) => ({ term, score: 0, matchReason: 'catalog order' }));
  const raw = q.split(/[^a-z0-9]+/).filter(Boolean);
  const meaningful = raw.filter((t) => !STOPWORDS.has(t));
  const toks = meaningful.length ? meaningful : raw;
  const hits: SearchHit[] = [];
  for (const term of pool) {
    const f = SEARCH_FIELDS[TERMS.indexOf(term)];
    let score = 0;
    let matchedTokens = 0;
    const reasons = new Set<string>();
    const qPhrase = q.replace(/-/g, ' ');
    if (term.slug === q.replace(/\s+/g, '-') || normalize(term.term) === q) {
      score += 100;
      reasons.add('exact name');
    } else if (toks.length > 1 && f.nameText.replace(/-/g, ' ').includes(qPhrase)) {
      score += 30;
      reasons.add('name');
    } else if (toks.length > 1 && f.akaText.replace(/-/g, ' ').includes(qPhrase)) {
      score += 24;
      reasons.add('alias');
    }
    toks.forEach((tok, i) => {
      const isLast = i === toks.length - 1 && raw[raw.length - 1] === tok;
      const st = stem(tok);
      for (const [key, weight, label] of FIELD_WEIGHTS) {
        const hit = f.stems[key].has(st) || (isLast && tok.length >= 2 && f.tok[key].some((w) => w.startsWith(tok)));
        if (hit) {
          matchedTokens++;
          score += weight;
          reasons.add(label);
          break;
        }
      }
    });
    if (score <= 0) continue;
    // Reward documents matching more of the query.
    score *= 0.5 + (0.5 * matchedTokens) / toks.length;
    hits.push({ term, score: round(score), matchReason: `Matched ${[...reasons].slice(0, 3).join(', ')}` });
  }
  hits.sort((a, b) => b.score - a.score || TERMS.indexOf(a.term) - TERMS.indexOf(b.term));
  return hits.slice(0, opts.limit ?? hits.length);
}

// ───────────────────────────── Slug suggestions ─────────────────────────────

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

/** Top-n closest canonical slugs for a misspelled slug (edit distance, then search overlap). */
export function closestSlugs(input: string, n = 3): string[] {
  const s = input.trim().toLowerCase();
  const searchRank = new Map(searchTerms(s.replace(/-/g, ' ')).map((h, i) => [h.term.slug, i]));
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

export function termToApi(t: Term, origin?: string) {
  return {
    slug: t.slug,
    term: t.term,
    aka: t.aka,
    domain: t.domain,
    domainName: getDomain(t.domain)?.name ?? t.domain,
    short: t.short,
    definition: t.definition,
    implementationNotes: t.implementationNotes,
    typicalValues: t.typicalValues,
    antiPatterns: t.antiPatterns,
    relatedTerms: t.relatedTerms,
    triggerPhrases: t.triggerPhrases,
    companionTerms: t.companionTerms,
    demo: { id: t.demoId, label: t.demoLabel, whatYouAreSeeing: t.whatYouAreSeeing },
    url: termUrl(t.slug, origin),
    json: originUrls(origin).termJson(t.slug),
  };
}

export function domainsToApi(origin?: string) {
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
      sampleTerms: terms.slice(0, 3).map((t) => t.slug),
      url: `${originUrls(origin).termsJson}?domain=${d.id}`,
    };
  });
}

/** Compact one-line-per-term plain text for low-token agent ingestion. */
export function termsAsText(terms: readonly Term[], origin?: string): string {
  const head = `# ${BRAND.name} — ${terms.length} terms · ${originUrls(origin).origin} · fields: slug | term | domain | rule | avoid`;
  return [head, ...terms.map((t) => `${t.slug} | ${t.term} | ${t.domain} | ${t.promptRule} | Avoid: ${t.promptAvoid}`)].join('\n') + '\n';
}

// ───────────────────────────── reframe_request ─────────────────────────────

export interface ReframedTerm {
  slug: string;
  term: string;
  domain: DomainId;
  score: number;
  matched: string[];
  whyItMatters: string;
  implementationNote: string;
  antiPatternsToAvoid: string[];
  url: string;
}

export interface ReframeResult {
  request: string;
  detectedDomains: DomainId[];
  recommendedTerms: ReframedTerm[];
  reframedPromptScaffold: string;
  engine: string;
}

const W_TRIGGER = 4;
const W_AKA = 3;
const W_ANTI = 2;
const W_BM25 = 1;
const W_COMPANION = 1.5;

/**
 * Deterministic request → vocabulary mapping. Scores every term with weighted phrase hits
 * on curated trigger phrases (4.0) and aliases (3.0), BM25 over anti-pattern text (2.0) and
 * definition/notes (1.0), then boosts companions of the top hits. Ties break on catalog order.
 */
export function reframeRequest(request: string, opts: { maxTerms?: number; origin?: string } = {}): ReframeResult {
  const maxTerms = Math.min(12, Math.max(3, Math.floor(opts.maxTerms ?? 6)));
  const seq = stemmedSeq(request);
  const qTokens = contentTokens(request);
  const scored = TERMS.map((t, i) => {
    const matched: string[] = [];
    let s = 0;
    for (const { phrase, seq: p } of TRIGGER_SEQS[i]) {
      if (containsPhrase(seq, p)) {
        s += W_TRIGGER * (p.length > 1 ? 1.25 : 1);
        matched.push(phrase);
      }
    }
    for (const { phrase, seq: p } of AKA_SEQS[i]) {
      if (containsPhrase(seq, p)) {
        s += W_AKA * (p.length > 1 ? 1.25 : 1);
        if (!matched.includes(phrase.toLowerCase())) matched.push(phrase.toLowerCase());
      }
    }
    s += W_ANTI * bm25(ANTI_INDEX, i, qTokens);
    s += W_BM25 * bm25(DEF_INDEX, i, qTokens);
    return { t, i, s, matched };
  });

  // Only terms with at least one curated phrase/alias hit are eligible as primary hits;
  // BM25 alone is too noisy to recommend a term but still ranks among eligible ones.
  const primary = scored.filter((x) => x.matched.length > 0).sort((a, b) => b.s - a.s || a.i - b.i);
  for (const top of primary.slice(0, 3)) {
    for (const c of top.t.companionTerms) {
      const target = scored.find((x) => x.t.slug === c);
      if (!target) continue;
      if (target.matched.length && !target.matched[0].startsWith('companion of')) {
        target.s += W_COMPANION;
      } else {
        // A companion-only term ranks just below the term that pulled it in, never above it.
        if (!target.matched.length) target.matched.push(`companion of ${top.t.slug}`);
        target.s = Math.min(target.s + W_COMPANION, top.s * 0.9);
      }
    }
  }
  const ranked = scored
    .filter((x) => x.matched.length > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, maxTerms);

  const domainScore = new Map<DomainId, number>();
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
      score: round(s),
      matched,
      whyItMatters: why,
      implementationNote: t.promptRule,
      antiPatternsToAvoid: t.antiPatterns,
      url: termUrl(t.slug, opts.origin),
    };
  });

  return {
    request,
    detectedDomains,
    recommendedTerms,
    reframedPromptScaffold: buildReframeScaffold(request, ranked.map((r) => r.t), opts.origin),
    engine: 'deterministic: trigger phrases ×4, aliases ×3, anti-pattern BM25 ×2, definition BM25 ×1, companion boost; no LLM',
  };
}

function buildReframeScaffold(request: string, terms: Term[], origin?: string): string {
  const u = originUrls(origin);
  if (!terms.length) {
    return [
      `## Reframed request`,
      `> ${request.trim()}`,
      '',
      `No ${BRAND.name} term matched this request. Name the data entities, metrics, pipelines, models or agent behaviors involved, or browse ${u.termsJson} / call \`search_terms\` on ${u.mcp}.`,
    ].join('\n');
  }
  const lines = [
    `## Reframed request`,
    `> ${request.trim()}`,
    '',
    `Build this using precise ${BRAND.name} vocabulary (${u.origin}). Treat each line as a hard constraint:`,
    '',
    ...terms.map((t, i) => `${i + 1}. **${t.term}** (\`${t.slug}\`): ${t.promptRule}\n   - Avoid: ${t.promptAvoid}`),
    '',
    `### Acceptance criteria`,
    ...terms.map((t) => `- [ ] ${t.term}: ${t.promptRule}`),
    '',
    `Before writing code or SQL, state the grain, metric definitions and validation plan you will use. Look up details with \`get_term\` on ${u.mcp} or GET ${u.termsJson}.`,
  ];
  return lines.join('\n');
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
  domain: DomainId;
  severity: Severity;
  triggeredBy: string[];
  riskIfOmitted: string;
  constraintToAdd: string;
  url: string;
}

export interface SharpenResult {
  coveredTerms: CoveredTerm[];
  missingCriticalTerms: MissingTerm[];
  sharpenedChecklist: string;
  detectedConcepts: string[];
  focusDomain: DomainId | null;
  engine: string;
}

/** Words that turn a mention into an explicit omission ("walk-forward validation is deferred"). */
// Deliberately narrow: a false "missing" is a safer audit error than a false "covered".
const NEGATION = /\b(not|skip|skipped|skipping|defer|deferred|tbd|out of scope|won't|will not|n\/a|omit|omitted)\b/;

/** True when `re` matches in at least one sentence that does not negate it. */
function affirmed(re: RegExp, text: string): boolean {
  return text.split(/(?<=[.!?;\n])\s+/).some((sentence) => re.test(sentence) && !NEGATION.test(sentence));
}

/** Per term: canonical names first, then aliases, each with its stemmed token sequence (built once). */
const MENTION_PHRASES = TERMS.map((t) => {
  const canonical = [t.term, t.slug, t.slug.replace(/-/g, ' ')];
  return [...canonical, ...t.aka].map((p) => ({ p, lower: p.toLowerCase(), seq: stemmedSeq(p), strong: canonical.includes(p) }));
});

function mentionEvidence(termIndex: number, text: string, seq: string[]): { evidence: string; strong: boolean } | null {
  for (const m of MENTION_PHRASES[termIndex]) {
    // Short aliases (e.g. "RAG", "CDC") must match as whole tokens, longer ones as phrases.
    if ((m.lower.length > 6 && text.includes(m.lower)) || containsPhrase(seq, m.seq)) return { evidence: `mentions "${m.p}"`, strong: m.strong };
  }
  return null;
}

/**
 * Deterministic spec audit: detects terms already named, fires curated concept rules
 * (src/data/auditRules.ts), and reports which required precision terms are missing, with
 * the risk and the constraint to add. Output order is stable: critical first, then rule order.
 */
export function sharpenSpec(draftSpec: string, opts: { focusDomain?: DomainId; origin?: string } = {}): SharpenResult {
  const text = draftSpec.toLowerCase();

  const covered = new Map<string, Mention>();
  // Mentions inside a negated sentence ("no lookback yet") don't count as coverage.
  const affirmedText = text
    .split(/(?<=[.!?;\n])\s+/)
    .filter((sentence) => !NEGATION.test(sentence))
    .join(' ');
  const affirmedSeq = stemmedSeq(affirmedText);
  for (const [i, t] of TERMS.entries()) {
    const ev = mentionEvidence(i, affirmedText, affirmedSeq);
    if (ev) covered.set(t.slug, { slug: t.slug, term: t.term, ...ev });
  }

  const missing = new Map<string, MissingTerm & { order: number }>();
  const concepts: string[] = [];
  AUDIT_RULES.forEach((rule, ruleIdx) => {
    const hit = rule.when.find((re) => re.test(text));
    if (!hit) return;
    concepts.push(rule.concept);
    rule.requires.forEach((req, reqIdx) => {
      const t = getTerm(req.slug);
      if (!t) throw new Error(`auditRules references unknown slug ${req.slug}`);
      // Naming the term canonically counts as covering it; a broad alias ("RAG") does not —
      // the draft must show the specific constraint (coveredBy) instead.
      if (covered.get(t.slug)?.strong) return;
      const evidence = req.coveredBy.find((re) => affirmed(re, text));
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

  const focus = opts.focusDomain ?? null;
  const missingList = [...missing.values()]
    .sort(
      (a, b) =>
        Number(b.domain === focus) - Number(a.domain === focus) ||
        Number(b.severity === 'critical') - Number(a.severity === 'critical') ||
        a.order - b.order,
    )
    .map(({ order: _order, ...m }) => m);

  const criteria = new Map<string, string>();
  for (const rule of AUDIT_RULES) for (const req of rule.requires) if (missing.has(req.slug)) criteria.set(req.slug, req.acceptanceCriterion);

  const checklist = missingList.length
    ? [
        `### Acceptance criteria to add (${BRAND.name} sharpen_spec)`,
        ...missingList.map((m) => `- [ ] **${m.term}** (\`${m.slug}\`, ${m.severity}): ${m.constraintToAdd} — _Done when:_ ${criteria.get(m.slug)}`),
      ].join('\n')
    : concepts.length
      ? `### ${BRAND.name} sharpen_spec\nAll precision terms required by the detected concepts (${concepts.join(', ')}) are already covered.`
      : `### ${BRAND.name} sharpen_spec\nNo auditable data/AI concepts detected. Name the tables, joins, pipelines, models or agent tools involved and re-run.`;

  return {
    coveredTerms: [...covered.values()].map(({ strong: _strong, ...c }) => c),
    missingCriticalTerms: missingList,
    sharpenedChecklist: checklist,
    detectedConcepts: concepts,
    focusDomain: focus,
    engine: 'deterministic: term mentions + curated concept→requirement rules (src/data/auditRules.ts); no LLM',
  };
}

// ───────────────────────────── Prompt Builder ─────────────────────────────

export type PromptMode = 'build' | 'review';

export function buildPrompt(slugs: readonly string[], mode: PromptMode, origin?: string): string {
  const u = originUrls(origin);
  const terms = slugs.map((s) => getTerm(s)).filter((t): t is Term => Boolean(t));
  const header = `Use the ${BRAND.name} data & AI lexicon (${u.origin} · MCP: ${u.mcp} · Skill: ${u.skill}).`;
  const footer = `If you need additional terms, implementation notes, or anti-patterns, query the ${BRAND.name} MCP server or GET ${u.termsJson}.`;
  if (!terms.length) {
    return mode === 'build'
      ? [
          header,
          '',
          'Before you design or write code, SQL, pipelines, models or agents for my request: call `reframe_request` with my request, adopt the returned terms as hard constraints, and run `sharpen_spec` on your plan. Name the exact mechanism (e.g. table grain, fanout join, walk-forward validation) instead of describing symptoms, and avoid every listed anti-pattern.',
          '',
          footer,
        ].join('\n')
      : [
          header,
          '',
          'Audit the PR, SQL model, pipeline or agent workflow I share: run `sharpen_spec` on it, then report each relevant term as PASS / FAIL / N/A with file:line evidence and flag every matching anti-pattern. Finish with a prioritized fix list.',
          '',
          footer,
        ].join('\n');
  }
  if (mode === 'build') {
    return [
      header,
      '',
      'Apply these domain standards to what we are building:',
      ...terms.map((t) => `- **${t.term}** (\`${t.slug}\`): ${t.promptRule} Avoid: ${t.promptAvoid}`),
      '',
      footer,
    ].join('\n');
  }
  return [
    header,
    '',
    'Audit the existing PR, SQL model, pipeline, or agent workflow I share against these standards. For each term, report PASS / FAIL / N/A with exact file:line evidence and flag any matching anti-pattern:',
    ...terms.map((t) => `- **${t.term}** (\`${t.slug}\`): Check: ${t.promptRule} Flag: ${t.promptAvoid}`),
    '',
    'Finish with a prioritized fix list (highest data-correctness risk first).',
    '',
    footer,
  ].join('\n');
}

// ───────────────────────────── Schema.org JSON-LD ─────────────────────────────

export function definedTermSetJsonLd(origin?: string) {
  const u = originUrls(origin);
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${u.origin}/#lexicon`,
    name: `${BRAND.name} — Data & AI Lexicon`,
    description: BRAND.description,
    url: `${u.origin}/`,
    inLanguage: 'en',
    hasDefinedTerm: TERMS.map((t) => definedTermNode(t, origin, false)),
  };
}

function definedTermNode(t: Term, origin: string | undefined, withContext: boolean) {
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
      ? { '@type': 'DefinedTermSet', '@id': `${u.origin}/#lexicon`, name: `${BRAND.name} — Data & AI Lexicon`, url: `${u.origin}/` }
      : `${u.origin}/#lexicon`,
  };
}

export function definedTermJsonLd(t: Term, origin?: string) {
  return definedTermNode(t, origin, true);
}

/** Serialize JSON for a <script type="application/ld+json"> block (escapes </script>). */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

// ───────────────────────────── SKILL.md ─────────────────────────────

export function buildSkillMd(origin?: string): string {
  const u = originUrls(origin);
  const byDomain = DOMAINS.map(
    (d) =>
      `### ${d.name} (\`${d.id}\`)\n` +
      termsInDomain(d.id)
        .map((t) => `- \`${t.slug}\` — **${t.term}**: ${t.promptRule} _Avoid:_ ${t.promptAvoid}`)
        .join('\n'),
  ).join('\n\n');
  return `---
name: ${BRAND.slug}
description: Precise data & AI engineering vocabulary (${TERMS.length} terms across analytics engineering, data engineering, product/retention analytics, ML & forecasting, and agentic AI engineering) with implementation notes and agent anti-patterns. Use when writing SQL, dbt models, pipelines, metrics, forecasts, ML models, RAG systems or AI agents, or when a request is vague ("build a churn dashboard", "make our warehouse AI-ready").
---

# ${BRAND.name} — Data & AI Lexicon

${BRAND.tagline} Source: ${u.origin}

## When to use
- Before building: map a vague request to exact terms (\`reframe_request\`) and adopt them as constraints.
- Before shipping: audit a draft spec, SQL model, pipeline or agent design (\`sharpen_spec\`) and add the missing acceptance criteria.
- While building: look up a term (\`get_term\`) for typical values, implementation notes and anti-patterns.

## Connect the remote MCP server (no API key, no sign-up)
- Claude Code: \`claude mcp add --transport http ${BRAND.mcpServerName} ${u.mcp}\`
- Cursor (\`.cursor/mcp.json\`): \`{ "mcpServers": { "${BRAND.mcpServerName}": { "url": "${u.mcp}" } } }\`
- Codex: \`codex mcp add ${BRAND.mcpServerName} --url ${u.mcp}\`
- Any Streamable HTTP MCP client: \`${u.mcp}\`

Tools: \`list_domains\`, \`search_terms\`, \`get_term\`, \`reframe_request\`, \`sharpen_spec\` — all deterministic and read-only.

## REST (CORS *, cached 5 min)
- \`GET ${u.domainsJson}\`
- \`GET ${u.termsJson}\` (\`?domain=<id>\`, \`?q=<keywords>\`, \`?format=text\` for one line per term)
- \`GET ${u.origin}/api/terms/<slug>.json\`

## CLI (Node 18+, zero dependencies)
\`\`\`sh
curl -fsSL ${u.cli} -o ${BRAND.cliFile}
node ${BRAND.cliFile} search fanout
node ${BRAND.cliFile} reframe "build a churn dashboard and forecast revenue"
node ${BRAND.cliFile} sharpen ./spec.md
\`\`\`

## Rules for agents
1. Name the mechanism, not the symptom: say "fanout join", not "numbers look too high".
2. State the table grain and metric definitions before writing SQL.
3. Treat each term's anti-patterns as review failures, not style notes.
4. When a request is vague, call \`reframe_request\` first; before handing back a plan, call \`sharpen_spec\` on it.
5. Never invent a term or slug; if \`get_term\` returns not_found, use its suggestions.

## Terms
${byDomain}
`;
}

// ───────────────────────────── CLI ─────────────────────────────

export function buildCliScript(origin?: string): string {
  const u = originUrls(origin);
  return CLI_SOURCE.replace(/__DATALEXICON_ORIGIN__/g, u.origin)
    .replace(/__DATALEXICON_NAME__/g, BRAND.name)
    .replace(/__DATALEXICON_FILE__/g, BRAND.cliFile)
    .replace(/__DATALEXICON_VERSION__/g, BRAND.version);
}

export { TERMS, DOMAINS, getTerm, resolveSlug };
