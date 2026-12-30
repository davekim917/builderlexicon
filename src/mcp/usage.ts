/**
 * Anonymous usage counts for /mcp: one Analytics Engine data point per JSON-RPC message.
 * Method, tool and client all come from untrusted input that can carry personal text, so every
 * stored value is one of the fixed labels in this file or a canonical tool name, never the input.
 * Dataset fields and queries: README.md, "MCP usage counts".
 */
export interface UsageDataset {
  writeDataPoint(point: { indexes: [client: string]; blobs: [method: string, tool: string] }): unknown;
}

/** Analytics Engine accepts at most this many data points per Worker invocation. */
export const MAX_POINTS_PER_REQUEST = 250;

const METHODS = new Set([
  'initialize',
  'server/discover',
  'ping',
  'tools/list',
  'tools/call',
  'prompts/list',
  'prompts/get',
  'resources/list',
  'resources/templates/list',
  'notifications/initialized',
  'notifications/cancelled',
]);

/** First match wins, so names that contain another client's name come first ("claude-code", "cursor-vscode"). */
const CLIENTS: readonly (readonly [label: string, pattern: RegExp])[] = [
  ['claude-code', /claude[ _-]?code/i],
  ['claude', /\bclaude/i],
  ['cursor', /\bcursor\b/i],
  ['codex', /\bcodex\b/i],
  ['chatgpt', /\bchatgpt\b|\bopenai-mcp\b/i],
  ['github-copilot', /\bcopilot\b/i],
  ['vscode', /\bvisual[ -]studio[ -]code\b|\bvscode\b/i],
  ['opencode', /\bopencode\b/i],
  ['antigravity', /\bantigravity\b/i],
  ['gemini-cli', /\bgemini[ -]cli\b/i],
  ['windsurf', /\bwindsurf\b/i],
  ['cline', /\bcline\b/i],
  ['roo-code', /\broo[ -]code\b/i],
  ['kilo-code', /\bkilo[ -]code\b/i],
  ['zed', /\bzed\b/i],
  ['goose', /\bgoose\b/i],
];

/** The first source that names a known client wins; otherwise "other" if any source had text, else "unknown". */
function clientLabel(...sources: unknown[]): string {
  const named = sources.filter((s): s is string => typeof s === 'string' && s.trim() !== '');
  for (const source of named) {
    const known = CLIENTS.find(([, pattern]) => pattern.test(source));
    if (known) return known[0];
  }
  return named.length ? 'other' : 'unknown';
}

type LooseMessage = { method?: unknown; params?: { name?: unknown; clientInfo?: { name?: unknown } | null } | null } | null;

/**
 * Never rejects, so callers need not await it. Writes start before the first await, inside the request.
 * Failures log fixed text only: an error message could quote the value that caused it.
 */
export async function recordUsage(dataset: UsageDataset | undefined, messages: readonly unknown[], headers: Headers, canonicalTool: (name: unknown) => string | undefined): Promise<void> {
  if (!dataset) return;
  try {
    const userAgent = headers.get('user-agent');
    if (messages.length > MAX_POINTS_PER_REQUEST) console.warn('[builderlexicon] mcp usage: batch over the data point limit, the rest is not counted');
    await Promise.all(
      (messages as readonly LooseMessage[]).slice(0, MAX_POINTS_PER_REQUEST).map((m) => {
        const method = typeof m?.method === 'string' && METHODS.has(m.method) ? m.method : 'other';
        const tool = method === 'tools/call' ? (canonicalTool(m?.params?.name) ?? 'unknown') : '';
        const client = method === 'initialize' ? clientLabel(m?.params?.clientInfo?.name, userAgent) : clientLabel(userAgent);
        return dataset.writeDataPoint({ indexes: [client], blobs: [method, tool] });
      }),
    );
  } catch {
    console.error('[builderlexicon] mcp usage: write failed, requests not counted');
  }
}
