import worker from '../src/worker';
import type { WorkerEnv } from '../src/router';

interface Point {
  indexes: string[];
  blobs: string[];
}

const PRIVATE = ['pat@example.com', '203.0.113.7', 'secret-cookie', 'secret-token', 'private question', 'request-id-1', 'secret_tool', 'secret/method'];

async function post(body: unknown, { env, headers = {} }: { env?: WorkerEnv; headers?: Record<string, string> } = {}) {
  const res = await worker.fetch(new Request('https://builderlexicon.com/mcp', { method: 'POST', headers, body: JSON.stringify(body) }), env);
  return { status: res.status, text: await res.text() };
}

/** Rows as [client, method, tool]: index1, blob1 and blob2 in the queries README.md documents. */
async function rowsFor(body: unknown, headers: Record<string, string> = {}) {
  const points: Point[] = [];
  await post(body, { env: { MCP_USAGE: { writeDataPoint: (p) => void points.push(p) } }, headers });
  return points.map((p) => [...p.indexes, ...p.blobs]);
}

const toolCall = (name: unknown, args: unknown = {}) => ({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });
const initialize = (clientInfo: unknown) => ({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo } });

afterEach(() => {
  vi.restoreAllMocks();
});

describe('/mcp usage counts', () => {
  it('writes one row per message in a batch, with tool calls separable from other traffic', async () => {
    const batch = [toolCall('get_term', { slug: 'fanout-join' }), toolCall('get_term', {}), toolCall('sharpen_spec'), { jsonrpc: '2.0', id: 2, method: 'tools/list' }, { jsonrpc: '2.0', method: 'notifications/initialized' }];
    expect(await rowsFor(batch, { 'user-agent': 'codex-mcp-client/0.180.0' })).toEqual([
      ['codex', 'tools/call', 'get_term'],
      ['codex', 'tools/call', 'get_term'],
      ['codex', 'tools/call', 'audit_spec'],
      ['codex', 'tools/list', ''],
      ['codex', 'notifications/initialized', ''],
    ]);
  });

  it.each([
    ['clientInfo beats the User-Agent', { name: 'cursor-vscode' }, 'claude-code/2.1.0 (cli)', 'cursor'],
    ['an unrecognized clientInfo falls back to the User-Agent', { name: 'my-proxy' }, 'claude-code/2.1.0 (cli)', 'claude-code'],
    ['a missing name falls back to the User-Agent', {}, 'opencode/1.19.6', 'opencode'],
    ['Claude apps are separate from Claude Code', { name: 'claude-ai' }, undefined, 'claude'],
    ['a display name with spaces', { name: 'Visual Studio Code' }, 'node', 'vscode'],
    ['nothing recognized', { name: 'my-agent' }, 'node', 'other'],
    ['no name anywhere', { name: 42 }, undefined, 'unknown'],
  ])('labels the client on initialize: %s', async (_case, clientInfo, userAgent, client) => {
    expect(await rowsFor(initialize(clientInfo), userAgent ? { 'user-agent': userAgent } : {})).toEqual([[client, 'initialize', '']]);
  });

  it('stores and logs fixed labels only, never text from the request', async () => {
    const logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map((level) => vi.spyOn(console, level).mockImplementation(() => undefined));
    const headers = { 'user-agent': 'pat@example.com agent', 'cf-connecting-ip': '203.0.113.7', cookie: 'secret-cookie', authorization: 'Bearer secret-token' };
    const batch = [
      { ...initialize({ name: 'pat@example.com', title: 'pat@example.com' }), id: 'request-id-1' },
      toolCall('ground_prompt', { request: 'private question' }),
      toolCall('secret_tool'),
      toolCall('constructor'),
      { jsonrpc: '2.0', id: 1, method: 'secret/method' },
      null,
    ];
    expect(await rowsFor(batch, headers)).toEqual([
      ['other', 'initialize', ''],
      ['other', 'tools/call', 'ground_prompt'],
      ['other', 'tools/call', 'unknown'],
      ['other', 'tools/call', 'unknown'],
      ['other', 'other', ''],
      ['other', 'other', ''],
    ]);
    const writeDataPoint = () => {
      throw new Error(PRIVATE.join());
    };
    await post(batch, { env: { MCP_USAGE: { writeDataPoint } }, headers });
    const logged = logs.flatMap((l) => l.mock.calls.flat().map(String)).join('\n');
    expect(logged).toContain('mcp usage: write failed');
    for (const text of PRIVATE) expect(logged).not.toContain(text);
  });

  it.each<[string, WorkerEnv | undefined]>([
    ['no env', undefined],
    ['no binding', {}],
    ['a malformed binding', { MCP_USAGE: {} } as WorkerEnv],
    ['a write that rejects', { MCP_USAGE: { writeDataPoint: () => Promise.reject(new Error('down')) } }],
    ['a write that never settles', { MCP_USAGE: { writeDataPoint: () => new Promise(() => undefined) } }],
  ])('answers the same with %s', async (_case, env) => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const call = toolCall('get_term', { slug: 'fanout-join' });
    const counted = await post(call, { env: { MCP_USAGE: { writeDataPoint: () => undefined } } });
    expect(counted.status).toBe(200);
    expect(JSON.parse(counted.text).result.structuredContent.slug).toBe('fanout-join');
    expect(await post(call, { env })).toEqual(counted);
  });

  it('stops writing at the 250 data points a Worker invocation may write, and still answers the whole batch', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const points: Point[] = [];
    const batch = Array.from({ length: 251 }, (_, id) => ({ jsonrpc: '2.0', id, method: 'ping' }));
    const { text } = await post(batch, { env: { MCP_USAGE: { writeDataPoint: (p) => void points.push(p) } } });
    expect(points).toHaveLength(250);
    expect(JSON.parse(text)).toHaveLength(251);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
