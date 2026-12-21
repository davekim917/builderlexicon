import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TERMS, termIndex } from '../src/data/terms';
import {
  DEFAULT_EMBEDDING_MODEL,
  QUERY_INSTRUCTION,
  computeCatalogEmbeddingHash,
  hydrateEmbeddingIndex,
  l2Normalize,
  quantizeEmbeddingsToInt8,
  scoreEmbeddings,
  validateAndNormalizeVector,
  type EmbeddingIndex,
  type EmbeddingIndexMeta,
} from '../src/lib/embeddings';
import { prepareHybridQueries, prepareHybridQuery, reframeRequest, reframeRequestWithEmbedding } from '../src/lib/lexicon';

function buildSyntheticIndex(overrides: Record<string, number[]>): { index: EmbeddingIndex; rawBytes: Uint8Array; meta: EmbeddingIndexMeta } {
  const f32Vecs: Float32Array[] = TERMS.map((t, i) => {
    const raw = overrides[t.slug] ?? [
      Math.cos((i + 1) * 1.13),
      Math.sin((i + 1) * 1.13),
      Math.cos((i + 1) * 2.71),
      Math.sin((i + 1) * 2.71),
      0,
      0,
      0,
      0,
    ];
    return l2Normalize(raw);
  });

  const quantized = quantizeEmbeddingsToInt8(f32Vecs);
  const meta: EmbeddingIndexMeta = {
    version: 1,
    model: DEFAULT_EMBEDDING_MODEL,
    queryInstruction: QUERY_INSTRUCTION,
    dims: quantized.dims,
    termCount: TERMS.length,
    catalogHash: computeCatalogEmbeddingHash(TERMS),
    quantization: 'int8-per-row-scale-le',
    scalesByteLength: quantized.scalesByteLength,
    vectorsByteLength: quantized.vectorsByteLength,
    maxCosineError: quantized.maxCosineError,
    meanCosineError: quantized.meanCosineError,
    builtAt: '2026-12-21T00:00:00.000Z',
    slugs: TERMS.map((t) => t.slug),
  };
  // Slice with an unaligned 1-byte offset to exercise byteOffset handling in hydrateEmbeddingIndex.
  const padded = new Uint8Array(quantized.rawBytes.byteLength + 1);
  padded.set(quantized.rawBytes, 1);
  const unalignedView = padded.subarray(1);
  return { index: hydrateEmbeddingIndex(meta, unalignedView), rawBytes: quantized.rawBytes, meta };
}

describe('embeddings index & hybrid grounding', () => {
  it('quantizes and hydrates little-endian int8 index from unaligned bytes, rejects malformed vectors, and handles topK=0 safely', () => {
    const { index } = buildSyntheticIndex({
      'qualify-deduplication': [0, 0, 0, 0, 1, 0, 0, 0],
    });
    const scores = scoreEmbeddings(index, [0, 0, 0, 0, 1, 0, 0, 0], 3);
    expect(scores.top[0].doc).toBe(termIndex('qualify-deduplication'));
    expect(scores.top[0].cosine).toBeCloseTo(1, 2);
    expect(scores.top[0].z).toBeGreaterThan(10);
    expect(scoreEmbeddings(index, [0, 0, 0, 0, 1, 0, 0, 0], 0).top).toEqual([]);

    expect(() => scoreEmbeddings(index, [1, 0, 0])).toThrow(/dims mismatch/);
    expect(() => hydrateEmbeddingIndex(index.meta, new Uint8Array(10))).toThrow(/binary size mismatch/);
    expect(() => validateAndNormalizeVector([0, 0, 0, 0], 4)).toThrow(/zero-norm/);
    expect(() => validateAndNormalizeVector([1, Number.NaN, 0, 0], 4)).toThrow(/non-finite/);
    expect(() => validateAndNormalizeVector([1, '0' as unknown as number, 0, 0], 4)).toThrow(/non-numeric/);
    // Very large finite coordinates (including Number.MAX_VALUE) normalize cleanly without overflowing to Infinity/0.
    const largeNorm = validateAndNormalizeVector([1e100, 0], 2);
    expect(largeNorm[0]).toBeCloseTo(1, 5);
    expect(Number.isFinite(largeNorm[0])).toBe(true);
    const maxValNorm = validateAndNormalizeVector([Number.MAX_VALUE, Number.MAX_VALUE], 2);
    expect(maxValNorm[0]).toBeCloseTo(Math.SQRT1_2, 5);
    expect(maxValNorm[1]).toBeCloseTo(Math.SQRT1_2, 5);
  });

  it('surfaces zero-lexical-overlap matches via calibrated semantic breakout, enforces dropoff from top eligible hit, and keeps flat queries empty', () => {
    const { index } = buildSyntheticIndex({
      'qualify-deduplication': [0, 0, 0, 0, 1, 0, 0, 0],
      'timezone-normalization-utc-local': [0, 0, 0, 0, 0.96, 0.28, 0, 0],
      'batch-bulk-endpoint-partial-failure': [0, 0, 0, 0, 0.72, 0.69, 0, 0],
    });

    // Top two are within 0.06 cosine dropoff and both pass; third is 0.28 below top eligible and gets dropped.
    const rescued = reframeRequestWithEmbedding('Keep only the newest revision for each record.', index, [0, 0, 0, 0, 1, 0, 0, 0], {
      maxTerms: 4,
    });
    expect(rescued.recommendedTerms.map((t) => t.slug)).toEqual(['qualify-deduplication', 'timezone-normalization-utc-local']);
    expect(rescued.recommendedTerms[0].matched[0]).toMatch(/^semantic \(/);
    expect(rescued.engine).toContain(DEFAULT_EMBEDDING_MODEL);

    // Flat/orthogonal query returns [] and never vetoes a strong BM25F breakout.
    const flatOffDomain = reframeRequestWithEmbedding('Recommend three mystery novels set in Maine.', index, [0, 0, 0, 0, 0, 0, 0, 1], {
      maxTerms: 4,
    });
    expect(flatOffDomain.recommendedTerms).toEqual([]);

    const bm25BreakoutPrompt =
      'Rounding invoice totals like $1.005 to the nearest cent drops a penny because floating point cents accumulate error.';
    const withFlatVec = reframeRequestWithEmbedding(bm25BreakoutPrompt, index, [0, 0, 0, 0, 0, 0, 0, 1], { maxTerms: 4 });
    expect(withFlatVec.recommendedTerms[0]?.slug).toBe('floating-point-vs-numeric-money');

    // null or empty batch matches synchronous reframeRequest exactly.
    expect(reframeRequestWithEmbedding(bm25BreakoutPrompt, index, null, { maxTerms: 4 })).toEqual(
      reframeRequest(bm25BreakoutPrompt, { maxTerms: 4 }),
    );
    expect(reframeRequestWithEmbedding(bm25BreakoutPrompt, index, [], { maxTerms: 4 })).toEqual(
      reframeRequest(bm25BreakoutPrompt, { maxTerms: 4 }),
    );
  });

  it('guarantees chunk pooling monotonicity: adding a chunk vector never suppresses a hit qualified by the whole query', () => {
    // Whole query along dim 4 scores qualify-deduplication at cos ~0.53 (passing 0.52 / z >= 3.8).
    // Chunk query scores it slightly higher at cos ~0.535 (below chunk 0.54 gate); whole-query eligibility must survive.
    const { index } = buildSyntheticIndex({
      'qualify-deduplication': [0, 0, 0, 0, 0.53, 0.535, 0.658, 0],
    });
    const wholeOnly = reframeRequestWithEmbedding('Keep only the newest revision for each record.', index, [0, 0, 0, 0, 1, 0, 0, 0], {
      maxTerms: 4,
    });
    expect(wholeOnly.recommendedTerms.map((t) => t.slug)).toEqual(['qualify-deduplication']);

    const withChunk = reframeRequestWithEmbedding(
      'Keep only the newest revision for each record.',
      index,
      [
        [0, 0, 0, 0, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 1, 0, 0],
      ],
      { maxTerms: 4 },
    );
    expect(withChunk.recommendedTerms.map((t) => t.slug)).toEqual(['qualify-deduplication']);

    // A stronger chunk matching a DIFFERENT term must also not drop the whole-query hit via cross-view dropoff.
    const { index: index2 } = buildSyntheticIndex({
      'qualify-deduplication': [0, 0, 0, 0, 0.56, 0, 0.828, 0],
      'timezone-normalization-utc-local': [0, 0, 0, 0, 0, 1, 0, 0],
    });
    const bothSurvive = reframeRequestWithEmbedding(
      'Keep only the newest revision for each record.',
      index2,
      [
        [0, 0, 0, 0, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 1, 0, 0],
      ],
      { maxTerms: 4 },
    );
    expect(bothSurvive.recommendedTerms.map((t) => t.slug)).toEqual(
      expect.arrayContaining(['qualify-deduplication', 'timezone-normalization-utc-local']),
    );
  });

  it('prunes off-target companions via semantic companion gating while preserving semantically aligned companions', () => {
    const parent = TERMS.find((t) => t.slug === 'floating-point-vs-numeric-money')!;
    const [firstComp, secondComp] = parent.companionTerms;
    const { index } = buildSyntheticIndex({
      'floating-point-vs-numeric-money': [0, 0, 0, 0, 1, 0, 0, 0],
      [firstComp]: [0, 0, 0, 0, 0.55, 0.835, 0, 0],
      [secondComp]: [0, 0, 0, 0, 0, 0, 1, 0],
    });

    const res = reframeRequestWithEmbedding(
      'Rounding invoice totals like $1.005 to the nearest cent drops a penny because floating point cents accumulate error.',
      index,
      [0, 0, 0, 0, 1, 0, 0, 0],
      { maxTerms: 4 },
    );
    const slugs = res.recommendedTerms.map((t) => t.slug);
    expect(slugs[0]).toBe('floating-point-vs-numeric-money');
    expect(slugs).toContain(firstComp);
    expect(slugs).not.toContain(secondComp);
  });

  it('prepareHybridQueries strips scope-excluded clauses, returns [] when fully excluded, and chunks long prompts', () => {
    expect(prepareHybridQuery("We're not building an invoice rounding floating point cent calculator.")).toBeNull();
    expect(prepareHybridQueries("We're not building an invoice rounding floating point cent calculator.")).toEqual([]);
    const partial = prepareHybridQuery(
      'Implement cursor pagination for directory records. There is no search box where older slower API responses overwrite newer results.',
    );
    expect(partial).toContain('cursor pagination');
    expect(partial).not.toContain('overwrite newer results');

    const longSpec =
      'Implement a TypeScript module in src/handler.ts that reads newline-delimited JSON objects from stdin and logs structured errors to stderr. ' +
      'Validate every incoming object against a strict input schema and exit cleanly with status zero when processing completes without fatal exceptions. ' +
      'Keep only the newest version of each record whenever duplicate rows arrive out of order.';
    const batch = prepareHybridQueries(longSpec);
    expect(batch.length).toBeGreaterThan(1);
    expect(batch.length).toBeLessThanOrEqual(5);

    const { index } = buildSyntheticIndex({ 'qualify-deduplication': [0, 0, 0, 0, 1, 0, 0, 0] });
    const rescued = reframeRequestWithEmbedding(
      'Keep only the newest revision for each record.',
      index,
      [
        [0, 0, 0, 0, 0, 0, 0, 1],
        [0, 0, 0, 0, 1, 0, 0, 0],
      ],
      { maxTerms: 4 },
    );
    expect(rescued.recommendedTerms.map((t) => t.slug)).toEqual(['qualify-deduplication']);
  });

  it('fails loud if either slugs or catalogHash diverge from the live catalog', () => {
    const { index } = buildSyntheticIndex({});
    const staleSlug: EmbeddingIndex = { ...index, meta: { ...index.meta, slugs: [...index.meta.slugs.slice(0, -1), 'not-a-real-slug'] } };
    expect(() => reframeRequestWithEmbedding('test', staleSlug, [0, 0, 0, 0, 1, 0, 0, 0])).toThrow(/stale/);

    const staleHash: EmbeddingIndex = { ...index, meta: { ...index.meta, catalogHash: '00000000000000000000000000000000' } };
    expect(() => reframeRequestWithEmbedding('test', staleHash, [0, 0, 0, 0, 1, 0, 0, 0])).toThrow(/stale/);
  });

  it('ground-hybrid CLI validates flags/JSONL, defaults missing ids, and enforces model-scoped cache round-trips offline', () => {
    const dir = mkdtempSync(join(tmpdir(), 'blexi-hybrid-cli-'));
    try {
      const { rawBytes, meta } = buildSyntheticIndex({
        'qualify-deduplication': [0, 0, 0, 0, 1, 0, 0, 0],
      });
      writeFileSync(join(dir, 'embeddings-int8.bin'), rawBytes);
      writeFileSync(join(dir, 'embeddings-meta.json'), JSON.stringify(meta));

      const prompt = 'Keep only the newest revision for each record.';
      const formatted = prepareHybridQuery(prompt, meta.queryInstruction)!;
      const cachePath = join(dir, 'cache.json');
      writeFileSync(
        cachePath,
        JSON.stringify({
          [`${meta.model}::${meta.dims}::${formatted}`]: [0, 0, 0, 0, 1, 0, 0, 0],
        }),
      );
      const jsonlPath = join(dir, 'tasks.jsonl');
      writeFileSync(jsonlPath, `${JSON.stringify({ prompt })}\n`);

      const out = execFileSync(
        'node',
        ['scripts/run-ts.mjs', 'scripts/ground-hybrid.ts', '--index-dir', dir, '--jsonl', jsonlPath, '--max-terms', '4', '--cache', cachePath],
        { encoding: 'utf8', env: { PATH: process.env.PATH ?? '' } },
      );
      const row = JSON.parse(out.trim()) as { id: string; recommendedTerms: Array<{ slug: string }> };
      expect(row.id).toBe('row_1');
      expect(row.recommendedTerms.map((t) => t.slug)).toEqual(['qualify-deduplication']);

      // Invalid --max-terms fails loud instead of silently clamping or returning empty.
      expect(() =>
        execFileSync(
          'node',
          ['scripts/run-ts.mjs', 'scripts/ground-hybrid.ts', '--index-dir', dir, '--jsonl', jsonlPath, '--max-terms', '2'],
          { encoding: 'utf8', stdio: 'pipe', env: { PATH: process.env.PATH ?? '' } },
        ),
      ).toThrow(/--max-terms must be an integer/);

      // Missing prompt field in JSONL fails loud with line number.
      const badJsonl = join(dir, 'bad.jsonl');
      writeFileSync(badJsonl, `${JSON.stringify({ id: 'P99' })}\n`);
      expect(() =>
        execFileSync(
          'node',
          ['scripts/run-ts.mjs', 'scripts/ground-hybrid.ts', '--index-dir', dir, '--jsonl', badJsonl, '--max-terms', '4'],
          { encoding: 'utf8', stdio: 'pipe', env: { PATH: process.env.PATH ?? '' } },
        ),
      ).toThrow(/bad\.jsonl:1/);

      // Non-object cache root (e.g. []) fails loud instead of silently discarding cached keys.
      const badCache = join(dir, 'bad-cache.json');
      writeFileSync(badCache, '[]');
      expect(() =>
        execFileSync(
          'node',
          ['scripts/run-ts.mjs', 'scripts/ground-hybrid.ts', '--index-dir', dir, '--jsonl', jsonlPath, '--max-terms', '4', '--cache', badCache],
          { encoding: 'utf8', stdio: 'pipe', env: { PATH: process.env.PATH ?? '' } },
        ),
      ).toThrow(/expected a JSON object/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
