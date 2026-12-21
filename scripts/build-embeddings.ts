/**
 * Build-time embedding compiler for BuilderLexicon (Step 1 offline prototype).
 * Embeds all live terms with Cloudflare Workers AI (@cf/qwen/qwen3-embedding-0.6b),
 * L2-normalizes each vector, quantizes to little-endian int8 with per-row float32 scales,
 * measures quantization error vs float32, and writes binary + metadata artifacts.
 *
 * Usage:
 *   node scripts/run-ts.mjs scripts/build-embeddings.ts --out <dir> [--model <id>] [--batch 32]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TERMS } from '../src/data/terms';
import {
  DEFAULT_EMBEDDING_MODEL,
  QUERY_INSTRUCTION,
  buildTermEmbeddingText,
  computeCatalogEmbeddingHash,
  embedViaCloudflareRest,
  quantizeEmbeddingsToInt8,
} from '../src/lib/embeddings';

const DEFAULT_OUT_DIR = process.env.BUILDERLEXICON_EMBEDDINGS_DIR ?? '.cache/embeddings';

async function main() {
  const args = process.argv.slice(2);
  const arg = (flag: string): string | undefined => {
    const idx = args.indexOf(flag);
    if (idx < 0) return undefined;
    const val = args[idx + 1];
    if (!val || val.startsWith('--')) throw new Error(`[build-embeddings] missing value for ${flag}`);
    return val;
  };
  const outDir = arg('--out') ?? DEFAULT_OUT_DIR;
  const model = arg('--model') ?? DEFAULT_EMBEDDING_MODEL;
  const batchRaw = arg('--batch') ?? '32';
  const batchSize = Number(batchRaw);
  if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 32) {
    throw new Error(`[build-embeddings] --batch must be an integer between 1 and 32 (got "${batchRaw}")`);
  }
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!accountId) throw new Error('[build-embeddings] CLOUDFLARE_ACCOUNT_ID is not set');
  const apiTokenEnv = arg('--api-token-env');
  const apiToken = apiTokenEnv ? process.env[apiTokenEnv] : undefined;

  const docs = TERMS.map(buildTermEmbeddingText);
  const catalogHash = computeCatalogEmbeddingHash(TERMS);

  console.log(`[build-embeddings] Embedding ${TERMS.length} terms with ${model} (batch=${batchSize})...`);
  const t0 = performance.now();
  const f32Vecs: Float32Array[] = [];
  let expectedDims: number | undefined;
  for (let i = 0; i < docs.length; i += batchSize) {
    const slice = docs.slice(i, i + batchSize);
    const vecs = await embedViaCloudflareRest(slice, { accountId, model, apiToken, expectedDims });
    expectedDims ??= vecs[0].length;
    f32Vecs.push(...vecs);
    if ((i / batchSize) % 10 === 0 || i + batchSize >= docs.length) {
      console.log(`  embedded ${Math.min(i + batchSize, docs.length)}/${docs.length} (${((performance.now() - t0) / 1000).toFixed(1)}s)`);
    }
  }

  const quantized = quantizeEmbeddingsToInt8(f32Vecs);

  mkdirSync(outDir, { recursive: true });
  const binPath = join(outDir, 'embeddings-int8.bin');
  const metaPath = join(outDir, 'embeddings-meta.json');
  writeFileSync(binPath, quantized.rawBytes);
  writeFileSync(
    metaPath,
    JSON.stringify(
      {
        version: 1,
        model,
        queryInstruction: QUERY_INSTRUCTION,
        dims: quantized.dims,
        termCount: TERMS.length,
        catalogHash,
        quantization: 'int8-per-row-scale-le',
        scalesByteLength: quantized.scalesByteLength,
        vectorsByteLength: quantized.vectorsByteLength,
        maxCosineError: quantized.maxCosineError,
        meanCosineError: quantized.meanCosineError,
        builtAt: new Date().toISOString(),
        slugs: TERMS.map((t) => t.slug),
      },
      null,
      2,
    ),
  );

  console.log(
    `[build-embeddings] Done in ${((performance.now() - t0) / 1000).toFixed(1)}s · ${TERMS.length}×${quantized.dims} int8 = ${(quantized.rawBytes.byteLength / 1024).toFixed(1)} KiB · maxCosErr=${quantized.maxCosineError.toFixed(5)} meanCosErr=${quantized.meanCosineError.toFixed(5)} · wrote ${binPath}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
