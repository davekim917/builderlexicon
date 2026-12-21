import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildCliScript } from '../src/lib/lexicon';
import { startLoopbackRouter, runNode } from './support/loopbackServer';

// Contained: loopback-only bridge to the in-process router, temp dir removed after, child env scrubbed to PATH.
let server: { origin: string; close: () => void };
let dir = '';
let cli = '';

beforeAll(async () => {
  server = await startLoopbackRouter();
  dir = mkdtempSync(join(tmpdir(), 'builderlexicon-cli-'));
  cli = join(dir, 'builderlexicon.mjs');
  writeFileSync(cli, buildCliScript(server.origin));
});
afterAll(() => {
  server.close();
  rmSync(dir, { recursive: true, force: true });
});

const run = (args: string[], input?: string) => runNode(cli, args, { cwd: dir, input });

describe('/cli/builderlexicon.mjs against a live server', () => {
  it('search / get / domains (human + --json), with not-found suggestions', async () => {
    const s = await run(['search', 'fanout', '--json']);
    expect(s.code).toBe(0);
    expect(JSON.parse(s.stdout).terms[0].slug).toBe('fanout-join');
    const g = await run(['get', 'scd-type-2']);
    expect(g.stdout).toContain('Agent anti-patterns:');
    const d = await run(['domains']);
    // Contract change (PR A + PR B): 12 founding domains + product-management + frontend, backend, systems = 16.
    expect(d.stdout.trim().split('\n')).toHaveLength(20);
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
