/**
 * Compact client search index schema and browser-side BM25F hydrator.
 *
 * The wire form is `PackedClientIndex` (served at /api/search-index.json and inlined in the client
 * bundle; < 120 KiB gzip budget, see BUDGET.indexGz in scripts/ci-guards.mjs). `unpackClientIndex`
 * restores the exact `{ s, t, a, d, v, sh }` entries, and the browser rebuilds the BM25F inverted index
 * from them once at load, sharing the exact same BM25F scorer (engine.ts) as MCP search_terms.
 */
import type { DomainSlug, VoiceId } from '../../data/types';
import { getVoice } from '../../data/voices';
import { buildBm25, fieldText, type FieldSpec } from './bm25';
import { hydrateIndex } from './engine';
import { stemmedSeq } from './text';

/**
 * Aliases kept per term in the client index. Equal to the schema's aka maximum (8) so Cmd+K and
 * server/MCP search match on the same aliases; a smaller cap silently hides later aliases from Cmd+K.
 */
export const CLIENT_AKA_MAX = 8;
/** `sh` (one-liner) hard cap; build-index fails loud above it. */
export const CLIENT_SHORT_MAX = 125;
/** Exact public key set of one entry (CI guards this). */
export const COMPACT_ENTRY_KEYS = ['s', 't', 'a', 'd', 'v', 'sh'] as const;

export interface CompactEntry {
  /** slug */
  s: string;
  /** display term */
  t: string;
  /** aka aliases (≤ CLIENT_AKA_MAX) */
  a: string[];
  /** domain id */
  d: DomainSlug;
  /** canonical voice id */
  v: VoiceId;
  /** short one-liner (≤ CLIENT_SHORT_MAX chars) */
  sh: string;
}

/** Decoded in-memory index: what search, cards and SSR read (`unpackClientIndex` of the wire form). */
export interface ClientIndex {
  version: string;
  count: number;
  /** Catalog order (domain order, then authoring order). */
  entries: CompactEntry[];
  /** Symptom map resolved to entry positions: [phrase, docs]. */
  syn: Array<[string, number[]]>;
}

/** Wire format version of `PackedClientIndex`; bump on any layout change. */
export const CLIENT_INDEX_FORMAT = 2;

/**
 * Wire form of the client index (src/generated/searchIndex.ts, GET /api/search-index.json). Lossless:
 * `unpackClientIndex(packClientIndex(x))` deep-equals `x`. Layout:
 * - `domains`: runs of `[domain id, consecutive entry count]` in entry order (entries are domain-grouped).
 * - `voices`: voice dictionary; a row's voice field is a base-36 index into it.
 * - `rows`: one line per entry (`\n`), fields split by `\t`: slug, term, voice index, one-liner, then
 *   each alias as its own trailing field (aliases may contain any other character). Slug tokens of the form `~k` (base-36 k) stand for the k-th lowercase word of
 *   the entry's term + aliases, so slugs that restate the term cost a few bytes.
 * - `syn`: consecutive symptom phrases sharing the same targets, `[phrases joined by \t, entry positions]`.
 */
export interface PackedClientIndex {
  format: typeof CLIENT_INDEX_FORMAT;
  version: string;
  count: number;
  domains: Array<[DomainSlug, number]>;
  voices: VoiceId[];
  rows: string;
  syn: Array<[string, number[]]>;
}

const ROW_SEP = '\n';
const FIELD_SEP = '\t';
const SLUG_REF = '~';
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CANONICAL_BASE36_UINT_RE = /^(?:0|[1-9a-z][0-9a-z]*)$/;

/** Strict parser for non-negative canonical base-36 integers; rejects trailing garbage like `0!`. */
function parseBase36Uint(raw: string): number | null {
  if (!CANONICAL_BASE36_UINT_RE.test(raw)) return null;
  const n = parseInt(raw, 36);
  return Number.isSafeInteger(n) ? n : null;
}

/** Lowercase words a slug token may reference: term first, then aliases in order. */
function slugWords(term: string, aka: readonly string[]): string[] {
  return [term, ...aka].flatMap((x) => x.toLowerCase().split(/[^a-z0-9]+/)).filter(Boolean);
}

function packSlug(e: CompactEntry): string {
  const words = slugWords(e.t, e.a);
  return e.s
    .split('-')
    .map((tok) => {
      const k = words.indexOf(tok);
      const ref = k >= 0 ? SLUG_REF + k.toString(36) : '';
      return ref && ref.length < tok.length ? ref : tok;
    })
    .join('-');
}

function unpackSlug(packed: string, term: string, aka: readonly string[]): string {
  if (!packed) throw new Error(`[client-index] empty slug for "${term}"`);
  const words = packed.includes(SLUG_REF) ? slugWords(term, aka) : null;
  const out = packed
    .split('-')
    .map((tok) => {
      if (!tok.includes(SLUG_REF)) return tok;
      if (!tok.startsWith(SLUG_REF)) throw new Error(`[client-index] malformed slug reference "${tok}" in "${term}"`);
      const idx = parseBase36Uint(tok.slice(1));
      const word = idx === null ? undefined : words![idx];
      if (word === undefined) throw new Error(`[client-index] slug reference "${tok}" has no word in "${term}"`);
      return word;
    })
    .join('-');
  if (!SLUG_RE.test(out)) throw new Error(`[client-index] decoded slug "${out}" is not lowercase kebab-case`);
  return out;
}

/** Encode the decoded index into its compact wire form. Throws (never mangles) on a value the layout cannot carry. */
export function packClientIndex(index: ClientIndex): PackedClientIndex {
  const problems: string[] = [];
  const voices: VoiceId[] = [];
  const voiceIdx = new Map<VoiceId, number>();
  const domains: Array<[DomainSlug, number]> = [];
  const rows = index.entries.map((e) => {
    if (!SLUG_RE.test(e.s)) problems.push(`${e.s}: slug is not lowercase kebab-case`);
    for (const [field, value] of [['t', e.t], ['sh', e.sh], ...e.a.map((a) => ['a', a])] as const) {
      if (value.includes(ROW_SEP) || value.includes(FIELD_SEP)) problems.push(`${e.s}: ${field} contains a tab or newline`);
    }
    if (e.a.some((a) => !a)) problems.push(`${e.s}: empty alias`);
    if (!voiceIdx.has(e.v)) voiceIdx.set(e.v, voices.push(e.v) - 1);
    const run = domains[domains.length - 1];
    if (run && run[0] === e.d) run[1]++;
    else domains.push([e.d, 1]);
    return [packSlug(e), e.t, voiceIdx.get(e.v)!.toString(36), e.sh, ...e.a].join(FIELD_SEP);
  });
  const syn: Array<[string, number[]]> = [];
  for (const [phrase, docs] of index.syn) {
    if (!phrase || phrase.includes(ROW_SEP) || phrase.includes(FIELD_SEP)) problems.push(`synonym ${JSON.stringify(phrase)} is empty or contains a tab or newline`);
    if (!docs.length || docs.some((d) => typeof d !== 'number' || !Number.isInteger(d) || d < 0 || d >= index.entries.length)) {
      problems.push(`synonym ${JSON.stringify(phrase)} has invalid target doc index`);
    }
    const last = syn[syn.length - 1];
    if (last && last[1].length === docs.length && last[1].every((d, i) => d === docs[i])) last[0] += FIELD_SEP + phrase;
    else syn.push([phrase, [...docs]]);
  }
  if (index.count !== index.entries.length) problems.push(`count ${index.count} ≠ ${index.entries.length} entries`);
  if (problems.length) throw new Error(`[client-index] cannot pack ${problems.length} value(s):\n  ${problems.join('\n  ')}`);
  return { format: CLIENT_INDEX_FORMAT, version: index.version, count: index.count, domains, voices, rows: rows.join(ROW_SEP), syn };
}

/** Decode the wire form back into `{ s, t, a, d, v, sh }` entries. Throws on a malformed or unknown-format index. */
export function unpackClientIndex(packed: PackedClientIndex): ClientIndex {
  if (!packed || typeof packed !== 'object' || packed.format !== CLIENT_INDEX_FORMAT) {
    throw new Error(`[client-index] unsupported format ${String(packed?.format)} (expected ${CLIENT_INDEX_FORMAT})`);
  }
  if (typeof packed.version !== 'string') throw new Error('[client-index] version must be a string');
  if (typeof packed.count !== 'number' || !Number.isInteger(packed.count) || packed.count < 0) {
    throw new Error(`[client-index] count ${String(packed.count)} must be a non-negative integer`);
  }
  if (typeof packed.rows !== 'string') throw new Error('[client-index] rows must be a string');
  if (!Array.isArray(packed.domains)) throw new Error('[client-index] domains must be an array');
  if (!Array.isArray(packed.voices) || packed.voices.some((v) => typeof v !== 'string' || !v)) {
    throw new Error('[client-index] voices must be an array of non-empty strings');
  }
  if (!Array.isArray(packed.syn)) throw new Error('[client-index] syn must be an array');

  if (packed.count === 0 && packed.rows !== '') {
    throw new Error('[client-index] count 0 requires empty rows');
  }
  const lines = packed.rows === '' ? [] : packed.rows.split(ROW_SEP);
  let domainSum = 0;
  for (const [j, run] of packed.domains.entries()) {
    if (!Array.isArray(run) || run.length !== 2 || typeof run[0] !== 'string' || !run[0] || typeof run[1] !== 'number' || !Number.isInteger(run[1]) || run[1] <= 0) {
      throw new Error(`[client-index] domain run ${j} is malformed`);
    }
    domainSum += run[1];
  }
  if (lines.length !== packed.count || domainSum !== packed.count) {
    throw new Error(`[client-index] ${lines.length} rows / ${domainSum} domain slots ≠ count ${packed.count}`);
  }
  const domainOf: DomainSlug[] = packed.domains.flatMap(([d, n]) => Array<DomainSlug>(n).fill(d));
  const entries = lines.map((line, i): CompactEntry => {
    const [slug, t, vi, sh, ...a] = line.split(FIELD_SEP);
    if (sh === undefined) throw new Error(`[client-index] row ${i} has fewer than 4 fields`);
    if (a.some((alias) => !alias)) throw new Error(`[client-index] row ${i} contains an empty alias`);
    const voiceIndex = parseBase36Uint(vi);
    if (voiceIndex === null || voiceIndex >= packed.voices.length) {
      throw new Error(`[client-index] row ${i} voice index "${vi}" is out of range`);
    }
    const v = packed.voices[voiceIndex];
    return { s: unpackSlug(slug, t, a), t, a, d: domainOf[i], v, sh };
  });
  const syn: Array<[string, number[]]> = [];
  for (const [j, item] of packed.syn.entries()) {
    if (!Array.isArray(item) || item.length !== 2 || typeof item[0] !== 'string' || !Array.isArray(item[1]) || !item[1].length) {
      throw new Error(`[client-index] syn entry ${j} is malformed`);
    }
    const [phrasesRaw, docs] = item;
    for (const doc of docs) {
      if (typeof doc !== 'number' || !Number.isInteger(doc) || doc < 0 || doc >= entries.length) {
        throw new Error(`[client-index] syn entry ${j} target ${String(doc)} is out of range [0, ${entries.length})`);
      }
    }
    const phrases = phrasesRaw.split(FIELD_SEP);
    if (phrases.some((p) => !p)) throw new Error(`[client-index] syn entry ${j} contains an empty phrase`);
    for (const p of phrases) syn.push([p, [...docs]]);
  }
  return { version: packed.version, count: packed.count, entries, syn };
}

export const CLIENT_FIELDS: readonly FieldSpec<CompactEntry>[] = [
  { name: 'term', weight: 4.0, text: (e) => fieldText.term(e.t, e.s) },
  { name: 'aka', weight: 3.0, text: (e) => fieldText.aka(e.a) },
  { name: 'short', weight: 1.5, text: (e) => e.sh },
  { name: 'voice', weight: 1.2, text: (e) => getVoice(e.v)?.practitioners ?? '' },
];

/** Rebuild the searchable BM25F index from the compact serialized form. */
export function hydrateClientIndex(index: ClientIndex) {
  const synonyms = index.syn.map(([phrase, docs]) => ({ seq: stemmedSeq(phrase).join(' '), phrase, docs }));
  return { ...hydrateIndex({ ...buildBm25(index.entries, CLIENT_FIELDS), synonyms }), entries: index.entries };
}
