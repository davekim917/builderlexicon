/**
 * Dense semantic embedding index & scorer for hybrid `ground_prompt`.
 * Zero external vector DB: catalog vectors are int8-quantized (per-row little-endian float32 scale
 * followed by int8 coordinates) and scanned in memory via a 4x-unrolled dot product.
 * Scores are approximate cosines (quantization perturbs row norms by ~1e-3).
 */
import { getDomain } from '../data/domains';
import { promptRule } from '../data/terms';
import type { LexiconTerm } from '../data/types';

export const DEFAULT_EMBEDDING_MODEL = '@cf/qwen/qwen3-embedding-0.6b';

export const QUERY_INSTRUCTION =
  'Instruct: Given a software, data, analytics, AI/ML, product, design, or finance problem or request, retrieve the specific technical concept, failure mode, or engineering invariant that directly applies.\nQuery: ';

export interface EmbeddingIndexMeta {
  version: 1;
  model: string;
  queryInstruction: string;
  dims: number;
  termCount: number;
  catalogHash: string;
  quantization: 'int8-per-row-scale-le';
  scalesByteLength: number;
  vectorsByteLength: number;
  maxCosineError: number;
  meanCosineError: number;
  builtAt: string;
  slugs: string[];
}

export interface EmbeddingIndex {
  meta: EmbeddingIndexMeta;
  scales: Float32Array;
  vectors: Int8Array;
}

export interface SemanticViewScores {
  cosines: Float32Array;
  zScores: Float32Array;
  mean: number;
  std: number;
  top: Array<{ doc: number; cosine: number; z: number }>;
}

export interface SemanticPooledHit {
  doc: number;
  cosine: number;
  z: number;
  fromChunk: boolean;
}

export interface SemanticBatchScores {
  maxCosines: Float32Array;
  maxZScores: Float32Array;
  wholeStd: number;
  eligible: SemanticPooledHit[];
}

/** Build the structured concept + failure-mode text embedded for each catalog term. */
export function buildTermEmbeddingText(t: LexiconTerm): string {
  const domainName = getDomain(t.domain)?.name ?? t.domain;
  const parts = [
    `${t.term} (${domainName})`,
    t.aka.length ? `Aliases: ${t.aka.join(', ')}` : '',
    `Summary: ${t.short}`,
    `Definition: ${t.definition}`,
    `Rule: ${promptRule(t)}`,
    t.antiPatterns.length ? `Anti-patterns: ${t.antiPatterns.slice(0, 3).join(' | ')}` : '',
    t.triggerPhrases.length ? `Symptoms: ${t.triggerPhrases.slice(0, 8).join('; ')}` : '',
  ];
  return parts.filter(Boolean).join('\n');
}

/** Deterministic FNV-1a 64-bit hex fingerprint over `(slug, embeddedText)` pairs — zero Node crypto dependency so Workers can run it too. */
export function computeCatalogEmbeddingHash(terms: readonly LexiconTerm[]): string {
  let h1 = 0xcbf29ce484222325n;
  let h2 = 0x84222325cbf29ce4n;
  const prime = 0x100000001b3n;
  const mask = 0xffffffffffffffffn;
  const feed = (s: string) => {
    for (let i = 0; i < s.length; i++) {
      const c = BigInt(s.charCodeAt(i));
      h1 = ((h1 ^ c) * prime) & mask;
      h2 = ((h2 ^ (c + 31n)) * prime) & mask;
    }
  };
  for (const t of terms) {
    feed(t.slug);
    feed('\0');
    feed(buildTermEmbeddingText(t));
    feed('\n');
  }
  return h1.toString(16).padStart(16, '0') + h2.toString(16).padStart(16, '0');
}

export function formatQueryForEmbedding(query: string, instruction = QUERY_INSTRUCTION): string {
  return `${instruction}${query.trim()}`;
}

/** Validate a numeric vector has expected dims, finite numeric coordinates, and non-zero L2 norm, then return its L2-normalized Float32Array. */
export function validateAndNormalizeVector(vec: unknown, expectedDims?: number, label = 'vector'): Float32Array {
  if (!vec || (typeof vec !== 'object') || typeof (vec as ArrayLike<unknown>).length !== 'number') {
    throw new Error(`[builderlexicon] invalid ${label}: expected array-like numeric vector`);
  }
  const arr = vec as ArrayLike<unknown>;
  const n = arr.length;
  if (n <= 0) throw new Error(`[builderlexicon] invalid ${label}: empty vector`);
  if (expectedDims !== undefined && n !== expectedDims) {
    throw new Error(`[builderlexicon] ${label} dims mismatch: expected ${expectedDims}, got ${n}`);
  }
  const nums = new Float64Array(n);
  let maxAbs = 0;
  for (let i = 0; i < n; i++) {
    const v = arr[i];
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      throw new Error(`[builderlexicon] invalid ${label}: non-finite or non-numeric coordinate at index ${i}`);
    }
    const a = Math.abs(v);
    if (a > maxAbs) maxAbs = a;
    nums[i] = v;
  }
  if (maxAbs <= 1e-12) {
    throw new Error(`[builderlexicon] invalid ${label}: zero-norm vector`);
  }
  // Scale by maxAbs in float64 before squaring so very large/small finite inputs never overflow/underflow Float32.
  let scaledSumSq = 0;
  for (let i = 0; i < n; i++) {
    const s = nums[i] / maxAbs;
    nums[i] = s;
    scaledSumSq += s * s;
  }
  const scaledNorm = Math.sqrt(scaledSumSq);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = nums[i] / scaledNorm;
  return out;
}

export function l2Normalize(vec: ArrayLike<number>): Float32Array {
  return validateAndNormalizeVector(vec);
}

/** Quantize normalized float32 vectors into a portable little-endian int8 binary (`Float32LE scales` + `Int8 vectors`). */
export function quantizeEmbeddingsToInt8(f32Vecs: readonly Float32Array[]): {
  rawBytes: Uint8Array;
  dims: number;
  scalesByteLength: number;
  vectorsByteLength: number;
  maxCosineError: number;
  meanCosineError: number;
} {
  if (!f32Vecs.length) throw new Error('[builderlexicon] cannot quantize empty vector list');
  const dims = f32Vecs[0].length;
  if (dims <= 0) throw new Error('[builderlexicon] cannot quantize 0-dim vectors');
  const count = f32Vecs.length;
  const scalesByteLength = count * 4;
  const vectorsByteLength = count * dims;
  const rawBytes = new Uint8Array(scalesByteLength + vectorsByteLength);
  const scaleView = new DataView(rawBytes.buffer, 0, scalesByteLength);
  const qData = new Int8Array(rawBytes.buffer, scalesByteLength, vectorsByteLength);
  const scales = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const v = validateAndNormalizeVector(f32Vecs[i], dims, `doc[${i}]`);
    let maxAbs = 0;
    for (let j = 0; j < dims; j++) {
      const a = Math.abs(v[j]);
      if (a > maxAbs) maxAbs = a;
    }
    const scale = maxAbs / 127;
    scales[i] = scale;
    scaleView.setFloat32(i * 4, scale, true);
    const invScale = 1 / scale;
    const base = i * dims;
    for (let j = 0; j < dims; j++) {
      qData[base + j] = Math.max(-127, Math.min(127, Math.round(v[j] * invScale)));
    }
  }

  let maxCosErr = 0;
  let sumCosErr = 0;
  const samples = Math.min(200, count);
  for (let a = 0; a < samples; a++) {
    const b = (a * 37 + 13) % count;
    let fDot = 0;
    let qDot = 0;
    const baseB = b * dims;
    for (let j = 0; j < dims; j++) {
      fDot += f32Vecs[a][j] * f32Vecs[b][j];
      qDot += f32Vecs[a][j] * qData[baseB + j];
    }
    const err = Math.abs(fDot - qDot * scales[b]);
    if (err > maxCosErr) maxCosErr = err;
    sumCosErr += err;
  }
  return {
    rawBytes,
    dims,
    scalesByteLength,
    vectorsByteLength,
    maxCosineError: Number(maxCosErr.toFixed(6)),
    meanCosineError: Number((sumCosErr / samples).toFixed(6)),
  };
}

/** Hydrate a compact little-endian int8 embedding index buffer (`Float32LE scales` followed by `Int8 vectors`). */
export function hydrateEmbeddingIndex(meta: EmbeddingIndexMeta, rawBytes: Uint8Array): EmbeddingIndex {
  const expectedScalesBytes = meta.termCount * 4;
  const expectedVecBytes = meta.termCount * meta.dims;
  const expectedTotal = expectedScalesBytes + expectedVecBytes;
  if (rawBytes.byteLength !== expectedTotal) {
    throw new Error(
      `[builderlexicon] embedding binary size mismatch: expected ${expectedTotal} bytes (${meta.termCount}×${meta.dims}), got ${rawBytes.byteLength}`,
    );
  }
  const view = new DataView(rawBytes.buffer, rawBytes.byteOffset, expectedScalesBytes);
  const scales = new Float32Array(meta.termCount);
  for (let i = 0; i < meta.termCount; i++) {
    const s = view.getFloat32(i * 4, true);
    if (!Number.isFinite(s) || s <= 0) {
      throw new Error(`[builderlexicon] invalid scale at index ${i}`);
    }
    scales[i] = s;
  }
  const vectors = new Int8Array(expectedVecBytes);
  vectors.set(new Int8Array(rawBytes.buffer, rawBytes.byteOffset + expectedScalesBytes, expectedVecBytes));
  return { meta, scales, vectors };
}

/**
 * Compute approximate cosine similarity and per-query z-score against all catalog terms in one pass.
 * Uses a 4x-unrolled int8 dot product. `topK <= 0` returns an empty `top` array safely.
 */
export function scoreEmbeddings(index: EmbeddingIndex, queryVecRaw: ArrayLike<number>, topK = 12): SemanticViewScores {
  const { dims, termCount } = index.meta;
  const q = validateAndNormalizeVector(queryVecRaw, dims, 'query embedding');
  const cosines = new Float32Array(termCount);
  const zScores = new Float32Array(termCount);
  const { scales, vectors } = index;
  let sum = 0;
  let sumSq = 0;
  const k = Math.max(0, Math.floor(topK));
  const top: Array<{ doc: number; cosine: number; z: number }> = [];
  let minTop = -Infinity;
  const dims4 = dims & ~3;

  for (let i = 0; i < termCount; i++) {
    let d0 = 0;
    let d1 = 0;
    let d2 = 0;
    let d3 = 0;
    const base = i * dims;
    let j = 0;
    for (; j < dims4; j += 4) {
      d0 += q[j] * vectors[base + j];
      d1 += q[j + 1] * vectors[base + j + 1];
      d2 += q[j + 2] * vectors[base + j + 2];
      d3 += q[j + 3] * vectors[base + j + 3];
    }
    let dot = d0 + d1 + d2 + d3;
    for (; j < dims; j++) dot += q[j] * vectors[base + j];
    const cos = dot * scales[i];
    cosines[i] = cos;
    sum += cos;
    sumSq += cos * cos;
    if (k > 0 && (top.length < k || cos > minTop)) {
      top.push({ doc: i, cosine: cos, z: 0 });
      top.sort((a, b) => b.cosine - a.cosine || a.doc - b.doc);
      if (top.length > k) top.pop();
      if (top.length === k) minTop = top[k - 1].cosine;
    }
  }
  const mean = termCount > 0 ? sum / termCount : 0;
  const variance = termCount > 0 ? Math.max(0, sumSq / termCount - mean * mean) : 0;
  const std = Math.sqrt(variance);
  if (std > 1e-6) {
    const invStd = 1 / std;
    for (let i = 0; i < termCount; i++) zScores[i] = (cosines[i] - mean) * invStd;
  }
  for (const h of top) h.z = zScores[h.doc];
  return { cosines, zScores, mean, std, top };
}

/**
 * Evaluate each query view (`queryVecs[0]` = whole query, `queryVecs[1..]` = optional sentence chunks)
 * against its own `(minCos, minZ)` eligibility gate and per-view `maxDrop` BEFORE pooling,
 * guaranteeing monotonicity: adding chunk vectors can never suppress a hit qualified by the whole query.
 */
export function scoreEmbeddingBatch(
  index: EmbeddingIndex,
  queryVecs: ReadonlyArray<ArrayLike<number>>,
  gates: { wholeMinCos: number; wholeMinZ: number; chunkMinCos: number; chunkMinZ: number; maxDrop: number },
): SemanticBatchScores {
  if (!queryVecs.length) {
    throw new Error('[builderlexicon] scoreEmbeddingBatch requires at least one query vector');
  }
  const n = index.meta.termCount;
  const maxCosines = new Float32Array(n);
  const maxZScores = new Float32Array(n);
  maxCosines.fill(-Infinity);
  maxZScores.fill(-Infinity);
  const eligibleByDoc = new Map<number, SemanticPooledHit>();
  let wholeStd = 0;

  for (let c = 0; c < queryVecs.length; c++) {
    const view = scoreEmbeddings(index, queryVecs[c], 0);
    if (c === 0) wholeStd = view.std;
    const minCos = c === 0 ? gates.wholeMinCos : gates.chunkMinCos;
    const minZ = c === 0 ? gates.wholeMinZ : gates.chunkMinZ;
    let viewTopEligibleCos = -Infinity;
    const viewEligible: SemanticPooledHit[] = [];
    for (let i = 0; i < n; i++) {
      const cos = view.cosines[i];
      const z = view.zScores[i];
      if (cos > maxCosines[i]) {
        maxCosines[i] = cos;
        maxZScores[i] = z;
      }
      if (cos >= minCos && z >= minZ) {
        if (cos > viewTopEligibleCos) viewTopEligibleCos = cos;
        viewEligible.push({ doc: i, cosine: cos, z, fromChunk: c > 0 });
      }
    }
    for (const h of viewEligible) {
      if (viewTopEligibleCos - h.cosine > gates.maxDrop) continue;
      const prev = eligibleByDoc.get(h.doc);
      if (!prev || h.cosine > prev.cosine) {
        eligibleByDoc.set(h.doc, h);
      }
    }
  }

  const eligible = [...eligibleByDoc.values()].sort((a, b) => b.cosine - a.cosine || a.doc - b.doc);
  return { maxCosines, maxZScores, wholeStd, eligible };
}

/** Call Cloudflare Workers AI REST endpoint with per-row validation, timeout, and transient-error retries. */
export async function embedViaCloudflareRest(
  texts: string[],
  opts: { accountId: string; model?: string; apiToken?: string; maxAttempts?: number; timeoutMs?: number; expectedDims?: number },
): Promise<Float32Array[]> {
  if (!texts.length) return [];
  const model = opts.model ?? DEFAULT_EMBEDDING_MODEL;
  const url = `https://api.cloudflare.com/client/v4/accounts/${opts.accountId}/ai/run/${model}`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opts.apiToken) headers.Authorization = `Bearer ${opts.apiToken}`;
  const maxAttempts = opts.maxAttempts ?? 4;
  const timeoutMs = opts.timeoutMs ?? 30_000;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ text: texts }),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.ok) {
        const json = (await res.json()) as { success: boolean; result?: { data?: unknown[] }; errors?: unknown[] };
        if (!json.success || !Array.isArray(json.result?.data) || json.result.data.length !== texts.length) {
          throw new Error(`Workers AI unexpected response: ${JSON.stringify(json.errors ?? json).slice(0, 300)}`);
        }
        const first = validateAndNormalizeVector(json.result.data[0], opts.expectedDims, 'Workers AI row[0]');
        const dims = opts.expectedDims ?? first.length;
        const out: Float32Array[] = [first];
        for (let i = 1; i < json.result.data.length; i++) {
          out.push(validateAndNormalizeVector(json.result.data[i], dims, `Workers AI row[${i}]`));
        }
        return out;
      }
      const body = await res.text();
      if ((res.status >= 500 || res.status === 429) && attempt < maxAttempts) {
        lastError = new Error(`Workers AI HTTP ${res.status}: ${body.slice(0, 200)}`);
        await new Promise((r) => setTimeout(r, 500 * attempt));
        continue;
      }
      throw new Error(`Workers AI HTTP ${res.status}: ${body.slice(0, 300)}`);
    } catch (err) {
      lastError = err;
      // Retry on transient fetch/network/timeout errors, not validation or 4xx HTTP errors.
      const msg = err instanceof Error ? err.message : String(err);
      const isPermanent = msg.startsWith('Workers AI HTTP 4') || msg.startsWith('[builderlexicon]') || msg.startsWith('Workers AI unexpected');
      if (isPermanent || attempt >= maxAttempts) throw err;
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Workers AI failed after retries');
}
