import { createServer, type Server } from 'node:http';
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { handle } from '../src/router';
import { buildCliScript } from '../src/lib/lexicon';

// Contained: loopback-only bridge to the in-process router, temp dir removed after, child env scrubbed to PATH.
let server: Server;
let origin = '';
let dir = '';
let cli = '';

beforeAll(async () => {
  server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const r = await handle(
      new Request(`${origin}${req.url}`, { method: req.method, headers: req.headers as Record<string, string>, body: chunks.length ? Buffer.concat(chunks) : undefined }),
    );
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  const addr = server.address();
  origin = `http://127.0.0.1:${typeof addr === 'object' && addr ? addr.port : 0}`;
  dir = mkdtempSync(join(tmpdir(), 'builderlexicon-cli-'));
  cli = join(dir, 'builderlexicon.mjs');
  writeFileSync(cli, buildCliScript(origin));
});
afterAll(() => {
  server.close();
  rmSync(dir, { recursive: true, force: true });
});

function run(args: string[], input?: string): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = execFile(process.execPath, [cli, ...args], { env: { PATH: process.env.PATH ?? '' }, cwd: dir, timeout: 20_000 }, (err, stdout, stderr) =>
      resolve({ code: err ? (typeof (err as { code?: unknown }).code === 'number' ? ((err as { code: number }).code) : 1) : 0, stdout, stderr }),
    );
    if (input !== undefined) child.stdin!.end(input);
  });
}

describe('/cli/builderlexicon.mjs against a live server', () => {
  it('search / get / domains (human + --json), with not-found suggestions', async () => {
    const s = await run(['search', 'fanout', '--json']);
    expect(s.code).toBe(0);
    expect(JSON.parse(s.stdout).terms[0].slug).toBe('fanout-join');
    const g = await run(['get', 'scd-type-2']);
    expect(g.stdout).toContain('Agent anti-patterns:');
    const d = await run(['domains']);
    // v2 contract: 12 domains.
    expect(d.stdout.trim().split('\n')).toHaveLength(12);
    const miss = await run(['get', 'fanout-jion']);
    expect(miss.code).toBe(1);
    expect(miss.stderr).toMatch(/did you mean: fanout-join/);
  });

  it('reframe and sharpen go through the MCP endpoint', async () => {
    const r = await run(['reframe', 'build a churn dashboard and forecast revenue', '--json']);
    expect(r.code).toBe(0);
    expect(JSON.parse(r.stdout).detectedDomains).toContain('forecasting-time-series');
    const s = await run(['sharpen', '-'], 'Incremental SQL model joining orders to order_items for daily revenue.');
    expect(s.code).toBe(0);
    expect(s.stdout).toMatch(/Missing: .*table-grain/);
    expect(s.stdout).toMatch(/late-arriving-data/);
  });
});
