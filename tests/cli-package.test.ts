import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { BRAND } from '../src/config/brand';
import { buildCliScript } from '../src/lib/lexicon';
import { startLoopbackRouter, runNode } from './support/loopbackServer';

// The "builderlexicon" npm package: generated-artifact parity, package contract, and the shipped binary's UX.
// Contained: loopback-only router bridge, temp dirs removed after, child env scrubbed to PATH (+ origin var).
const PKG_DIR = resolve('packages/cli');
const BIN = join(PKG_DIR, 'bin/builderlexicon.mjs');
const pkg = JSON.parse(readFileSync(join(PKG_DIR, 'package.json'), 'utf8'));
const DEAD_ORIGIN = 'http://127.0.0.1:9';

let server: { origin: string; close: () => void };
let tmp = '';
beforeAll(async () => {
  server = await startLoopbackRouter();
  tmp = mkdtempSync(join(tmpdir(), 'builderlexicon-pkg-'));
});
afterAll(() => {
  server.close();
  rmSync(tmp, { recursive: true, force: true });
});

const run = (args: string[], opts: { input?: string; env?: Record<string, string>; bin?: string; nodeArgs?: string[] } = {}) =>
  runNode(opts.bin ?? BIN, args, { cwd: tmp, input: opts.input, nodeArgs: opts.nodeArgs, env: opts.env ?? { BUILDERLEXICON_ORIGIN: server.origin } });

describe('packages/cli generated artifact + package contract', () => {
  it('bin is the production-origin render of src/lib/cliSource.ts, byte for byte (npm run cli:sync)', () => {
    expect(readFileSync(BIN, 'utf8')).toBe(buildCliScript(BRAND.productionOrigin));
  });

  it('package.json is publishable: name, version = BRAND.version, bin, engines, zero deps, metadata', () => {
    expect(pkg.name).toBe('builderlexicon');
    expect(pkg.private).toBeUndefined();
    expect(pkg.version).toBe(BRAND.version);
    expect(pkg.bin).toEqual({ builderlexicon: 'bin/builderlexicon.mjs', blexi: 'bin/builderlexicon.mjs' });
    expect(pkg.bin.builderlexicon).toBe('bin/builderlexicon.mjs');
    expect(pkg.bin.blexi).toBe(pkg.bin.builderlexicon);
    expect(pkg.bin).not.toHaveProperty('blex');
    expect(pkg.type).toBe('module');
    expect(pkg.engines).toEqual({ node: '>=18' });
    expect(pkg.files).toEqual(['bin/builderlexicon.mjs']);
    for (const k of ['dependencies', 'optionalDependencies', 'peerDependencies', 'bundleDependencies', 'bundledDependencies']) expect(pkg[k], k).toBeUndefined();
    expect(pkg.license).toBe('MIT');
    expect(pkg.author).toBe('Dave Kim');
    expect(pkg.homepage).toBe('https://builderlexicon.com');
    expect(pkg.bugs).toEqual({ url: 'https://github.com/davekim917/builderlexicon/issues' });
    expect(pkg.repository).toEqual({ type: 'git', url: 'git+https://github.com/davekim917/builderlexicon.git', directory: 'packages/cli' });
    expect(readFileSync(join(PKG_DIR, 'LICENSE'), 'utf8')).toContain('Copyright (c) 2026 Dave Kim');
    expect(readFileSync(BIN, 'utf8').startsWith('#!/usr/bin/env node\n')).toBe(true);
    // npm always packs README.md; an empty one ships a blank package page.
    expect(readFileSync(join(PKG_DIR, 'README.md'), 'utf8').trim().length).toBeGreaterThan(0);
  });

  it.skipIf(process.platform === 'win32')('bin is executable (a global install runs it through its shebang)', () => {
    expect(statSync(BIN).mode & 0o111).toBe(0o111);
  });
});

describe('npm binary: help, version, argument errors', () => {
  it.each([
    [['--help'], 0, 'stdout', /Usage: builderlexicon <command>/],
    [['-h'], 0, 'stdout', /-v, --version/],
    [['search', 'x', '--help'], 0, 'stdout', /Commands:/],
    [[], 1, 'stderr', /Usage: builderlexicon <command>/],
    [['--bogus', 'value'], 1, 'stderr', /^error: unknown option: --bogus\n/],
    [['search', 'fanout', '-x'], 1, 'stderr', /^error: unknown option: -x\n/],
    [['frobnicate'], 1, 'stderr', /^error: unknown command: frobnicate\n/],
    [['search', 'fanout', '--limit'], 1, 'stderr', /^error: option --limit requires a value\n/],
    [['search', 'fanout', '--domain', '--json'], 1, 'stderr', /^error: option --domain requires a value\n/],
    [['search', 'fanout', '--limit=abc'], 1, 'stderr', /must be a non-negative integer/],
    [['domains', '--json=yes'], 1, 'stderr', /^error: option --json does not take a value\n/],
    [['domains', '--origin', 'not a url'], 1, 'stderr', /^error: invalid --origin: "not a url" \(expected an http\(s\) URL/],
    [['domains', '--origin', 'ftp://example.com'], 1, 'stderr', /^error: invalid --origin/],
    [['get', 'nonexistent-slug-xyz'], 1, 'stderr', /^error: not_found — did you mean: /],
    // Positionals that collide with Object.prototype keys are positionals, not flags.
    [['search', 'constructor', '--json'], 0, 'stdout', /"terms"/],
    [['search', 'toString', 'valueOf', '--json'], 0, 'stdout', /"terms"/],
    [['search', '__proto__', '--json'], 0, 'stdout', /"terms"/],
    [['get', 'hasOwnProperty'], 1, 'stderr', /^error: not_found — did you mean: /],
    [['constructor'], 1, 'stderr', /^error: unknown command: constructor\n/],
    // Options a command does not take are rejected, not ignored; --json and --origin are global.
    [['search', 'fanout', '--max', '3'], 1, 'stderr', /^error: option --max is not supported by search\n/],
    [['reframe', 'build a churn dashboard', '--domain', 'x'], 1, 'stderr', /^error: option --domain is not supported by reframe\n/],
    [['domains', '--limit', '5'], 1, 'stderr', /^error: option --limit is not supported by domains\n/],
    [['get', 'idempotency', '--limit', '3'], 1, 'stderr', /^error: option --limit is not supported by get\n/],
    [['search', 'fanout', '--voice', 'y'], 1, 'stderr', /^error: unknown option: --voice\n/],
    [['sharpen', 'plan.md', '--offset=2'], 1, 'stderr', /^error: option --offset is not supported by sharpen\n/],
    // Numeric flags take negative numbers as values, so the integer check reports them.
    [['search', 'fanout', '--limit', '-1'], 1, 'stderr', /^error: option --limit must be a non-negative integer \(got "-1"\)\n/],
    [['search', 'fanout', '--limit=0'], 1, 'stderr', /^error: option --limit must be at least 1\n/],
    // Server-side 400s keep the allowed values.
    [['search', 'fanout', '--limit', '999'], 1, 'stderr', /^error: invalid_limit \(allowed: integer 1–\d+\)\n/],
    [['search', 'fanout', '--domain', 'nope'], 1, 'stderr', /^error: invalid_domain \(allowed: [^)]*product-behavior-analytics/],
    // MCP argument-validation errors are one clean line, never the echoed inputSchema.
    [['ground', 'hi'], 1, 'stderr', /^error: ground_prompt: invalid arguments: "request" must be at least \d+ characters\n/],
    [['ground', 'quiet Sundays show zero inventory', '--concepts', ','], 1, 'stderr', /^error: option --concepts requires at least one concept\n/],
    [['ground', 'quiet Sundays show zero inventory', '--companions', '--no-companions'], 1, 'stderr', /^error: cannot combine --companions and --no-companions\n/],
    [['audit', '-'], 1, 'stderr', /^error: audit needs a non-empty draft\n/],
    [['reframe', 'hi'], 1, 'stderr', /^error: reframe_request: invalid arguments: "request" must be at least \d+ characters\n/],
    [['sharpen', '-'], 1, 'stderr', /^error: sharpen needs a non-empty draft\n/],
    [['sharpen', 'missing-draft.md'], 1, 'stderr', /^error: cannot read missing-draft\.md: ENOENT\n/],
  ])('%j → exit %i, %s %s', async (args, code, stream, re) => {
    const r = await run(args, { input: '' });
    expect(r.code).toBe(code);
    expect(r[stream as 'stdout' | 'stderr']).toMatch(re);
    expect(r.stderr).not.toMatch(/\n\s+at /); // no stack traces
    expect(r.stderr).not.toMatch(/inputSchema/);
    if (code === 1) {
      expect(r.stdout).toBe('');
      if (args.length) expect(r.stderr.trim().split('\n').length).toBeLessThanOrEqual(2); // message + "Run ... --help"
    }
  });

  it('--version / -v print the adjacent package.json version', async () => {
    for (const flag of ['--version', '-v']) {
      expect(await run([flag])).toEqual({ code: 0, stdout: `${pkg.version}\n`, stderr: '' });
    }
  });

  it('version resolves through npm-style bin symlinks, and falls back to the baked version without our package.json', async () => {
    const fakePkg = join(tmp, 'fake-pkg');
    mkdirSync(join(fakePkg, 'bin'), { recursive: true });
    copyFileSync(BIN, join(fakePkg, 'bin/builderlexicon.mjs'));
    writeFileSync(join(fakePkg, 'package.json'), JSON.stringify({ name: 'builderlexicon', version: '9.9.9-test', bin: { builderlexicon: 'bin/builderlexicon.mjs' } }));
    mkdirSync(join(tmp, 'dotbin'));
    symlinkSync(join(fakePkg, 'bin/builderlexicon.mjs'), join(tmp, 'dotbin/builderlexicon'));
    // --preserve-symlinks-main keeps import.meta.url on the symlink (node resolves it otherwise, before the CLI runs),
    // so only the CLI's own realpathSync can reach bin/../package.json.
    const viaSymlink = { bin: join(tmp, 'dotbin/builderlexicon'), nodeArgs: ['--preserve-symlinks-main'] };
    expect((await run(['-v'], viaSymlink)).stdout).toBe('9.9.9-test\n');
    // Negative control: the same binary without realpathSync misses that package.json and reports the baked version.
    const src = readFileSync(BIN, 'utf8');
    const noRealpath = src.replace('dirname(realpathSync(fileURLToPath(import.meta.url)))', 'dirname(fileURLToPath(import.meta.url))');
    expect(noRealpath).not.toBe(src);
    writeFileSync(join(fakePkg, 'bin/builderlexicon.mjs'), noRealpath);
    expect((await run(['-v'], viaSymlink)).stdout).toBe(`${BRAND.version}\n`);

    // Single-file download next to someone else's package.json: ignore it, use the baked BRAND.version.
    const download = join(tmp, 'project/tools');
    mkdirSync(download, { recursive: true });
    writeFileSync(join(tmp, 'project/package.json'), JSON.stringify({ name: 'someone-else', version: '0.0.1' }));
    copyFileSync(BIN, join(download, 'builderlexicon.mjs'));
    expect((await run(['--version'], { bin: join(download, 'builderlexicon.mjs') })).stdout).toBe(`${BRAND.version}\n`);
    expect((await run(['--help'], { bin: join(download, 'builderlexicon.mjs') })).stdout).toContain('Usage: node builderlexicon.mjs <command>');
  });
});

describe('npm binary: all 5 commands with --json against the loopback router', () => {
  it('search / get / domains / reframe / sharpen', async () => {
    const s = await run(['search', 'idempotency', '--limit=3', '--json']);
    expect(s.code).toBe(0);
    const sj = JSON.parse(s.stdout);
    expect(sj.terms[0].slug).toBe('idempotency');
    expect(sj.terms.length).toBeLessThanOrEqual(3);

    const g = await run(['get', 'idempotency', '--json']);
    expect(g.code).toBe(0);
    expect(JSON.parse(g.stdout)).toMatchObject({ slug: 'idempotency', definition: expect.any(String) });

    const d = await run(['domains', '--json']);
    expect(d.code).toBe(0);
    expect(JSON.parse(d.stdout).domains.map((x: { id: string }) => x.id)).toContain('product-behavior-analytics');

    const r = await run(['reframe', 'build a churn dashboard and forecast revenue', '--max', '4', '--json']);
    expect(r.code).toBe(0);
    expect(JSON.parse(r.stdout).detectedDomains).toContain('forecasting-time-series');

    const gc = await run([
      'ground',
      'Quiet Sundays look like zero stock because branches only send readings when inventory changes.',
      '--concepts',
      'semi-additive inventory balance; date spine gap filling',
      '--max',
      '4',
      '--json',
    ]);
    expect(gc.code).toBe(0);
    expect(JSON.parse(gc.stdout).recommendedTerms.map((t: { slug: string }) => t.slug)).toEqual([
      'date-spine-gap-filling',
      'semi-additive-facts',
    ]);

    const gcCompanions = await run([
      'ground',
      'Customers find another workspace organization document in their bulk download.',
      '--concepts',
      'object-level authorization IDOR',
      '--companions',
      '--max',
      '4',
      '--json',
    ]);
    expect(gcCompanions.code).toBe(0);
    expect(JSON.parse(gcCompanions.stdout).recommendedTerms.length).toBeGreaterThan(1);

    const noCompanions = await run([
      'ground',
      'Customers find another workspace organization document in their bulk download with IDOR.',
      '--no-companions',
      '--max',
      '4',
      '--json',
    ]);
    expect(noCompanions.code).toBe(0);
    expect(JSON.parse(noCompanions.stdout).recommendedTerms.map((t: { slug: string }) => t.slug)).toEqual([
      'idor-bola-object-level-authz',
    ]);

    const sh = await run(['sharpen', '-', '--json'], { input: 'Incremental SQL model joining orders to order_items for daily revenue.' });
    expect(sh.code).toBe(0);
    expect(JSON.parse(sh.stdout).missingCriticalTerms.map((m: { slug: string }) => m.slug)).toContain('table-grain');
  });

  it('sharpen <file> reads the draft from disk', async () => {
    writeFileSync(join(tmp, 'draft.md'), 'Incremental SQL model joining orders to order_items for daily revenue.');
    const r = await run(['sharpen', 'draft.md', '--max', '3', '--json']);
    expect(r.code).toBe(0);
    expect(JSON.parse(r.stdout).missingCriticalTerms.map((m: { slug: string }) => m.slug)).toContain('table-grain');
  });

  it('"--" ends option parsing: later dash-words are keywords, not flags', async () => {
    const r = await run(['search', '--json', '--', '-v']);
    expect(r.code).toBe(0);
    expect(JSON.parse(r.stdout)).toMatchObject({ terms: expect.any(Array) });
  });

  it('human search footer counts what remains after --offset', async () => {
    const total = JSON.parse((await run(['search', 'data', '--limit', '1', '--json'])).stdout).total;
    expect(total).toBeGreaterThan(5);
    const r = await run(['search', 'data', '--limit', '2', '--offset', '3']);
    expect(r.code).toBe(0);
    expect(r.stdout.trim().split('\n').at(-1)).toBe(`… ${total - 3 - 2} more (use --offset)`);
  });

  it('--origin overrides BUILDERLEXICON_ORIGIN; an unreachable origin is a clean exit 1', async () => {
    const ok = await run(['domains', '--json', `--origin=${server.origin}`], { env: { BUILDERLEXICON_ORIGIN: DEAD_ORIGIN } });
    expect(ok.code).toBe(0);
    const down = await run(['domains'], { env: { BUILDERLEXICON_ORIGIN: DEAD_ORIGIN } });
    expect(down.code).toBe(1);
    expect(down.stderr).toMatch(/^error: could not reach http:\/\/127\.0\.0\.1:9 /);
  });
});

describe('blexi alias', () => {
  const NPX_BLEXI = /\bnpx\s+(?:--?\S+\s+)*blexi?\b/i;

  it('README and CLI help never recommend npx blexi', async () => {
    const readme = readFileSync(join(PKG_DIR, 'README.md'), 'utf8');
    expect(readme).not.toMatch(NPX_BLEXI);
    expect(readme).toMatch(/\bnpx builderlexicon\b/);
    expect(readme).toMatch(/\bblexi get\b/);
    expect(readme).not.toMatch(/\bblex\b/);
    const help = await run(['--help']);
    expect(help.code).toBe(0);
    expect(help.stdout).not.toMatch(NPX_BLEXI);
    expect(help.stdout).toContain('blexi is a short alias for builderlexicon');
    expect(readFileSync(BIN, 'utf8')).not.toMatch(NPX_BLEXI);
  });

  it('the blexi bin symlink resolves to the same entrypoint, version and output', async () => {
    const fakePkg = join(tmp, 'alias-pkg');
    mkdirSync(join(fakePkg, 'bin'), { recursive: true });
    copyFileSync(BIN, join(fakePkg, 'bin/builderlexicon.mjs'));
    writeFileSync(join(fakePkg, 'package.json'), JSON.stringify({ ...pkg, version: '9.9.9-blexi' }));
    mkdirSync(join(tmp, 'alias-dotbin'), { recursive: true });
    for (const name of ['builderlexicon', 'blexi']) symlinkSync(join(fakePkg, 'bin/builderlexicon.mjs'), join(tmp, 'alias-dotbin', name));
    const via = (name: string, args: string[]) => run(args, { bin: join(tmp, 'alias-dotbin', name), nodeArgs: ['--preserve-symlinks-main'] });
    for (const args of [['--version'], ['--help'], ['get', 'idempotency', '--json']]) {
      const a = await via('blexi', args);
      const b = await via('builderlexicon', args);
      expect(a.code, args.join(' ')).toBe(0);
      expect(a).toEqual(b);
    }
    // Sentinel version proves the blexi symlink resolved the adjacent package.json rather than the baked version.
    expect((await via('blexi', ['--version'])).stdout).toBe('9.9.9-blexi\n');
  });

  it('single-file download --help omits the blexi alias note and has no double blank line', async () => {
    const download = join(tmp, 'standalone');
    mkdirSync(download, { recursive: true });
    copyFileSync(BIN, join(download, 'builderlexicon.mjs'));
    const h = await run(['--help'], { bin: join(download, 'builderlexicon.mjs') });
    expect(h.code).toBe(0);
    expect(h.stdout).not.toContain('blexi');
    expect(h.stdout).not.toContain('\n\n\n');
    const pkgHelp = await run(['--help']);
    expect(pkgHelp.stdout).not.toContain('\n\n\n');
    expect(pkgHelp.stdout).toContain('blexi is a short alias for builderlexicon');
  });
});
