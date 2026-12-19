/**
 * Source of the zero-dependency CLI served at /cli/builderlexicon.mjs.
 * Placeholders (__BUILDERLEXICON_*__) are replaced per request with the serving origin, so a
 * preview deployment's CLI talks to that preview. Written without backticks or "${" so it
 * can live inside a template literal.
 */
export const CLI_SOURCE = String.raw`#!/usr/bin/env node
// __BUILDERLEXICON_NAME__ CLI v__BUILDERLEXICON_VERSION__ — zero dependencies, Node 18+.
// Usage: node __BUILDERLEXICON_FILE__ <command> [args] [--json] [--origin <url>]
//   search <keywords> [--domain <id>] [--voice <id>] [--limit <n>] [--offset <n>]
//   get <slug>
//   domains
//   reframe "<vague request>" [--max <n>]
//   sharpen <file.md | -> [--domain <id>] [--max <n>]   (reads the draft from a file or stdin)
import { readFileSync } from 'node:fs';

const DEFAULT_ORIGIN = '__BUILDERLEXICON_ORIGIN__';

function parseArgs(argv) {
  const out = { _: [], json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') out.json = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else if (a.startsWith('--')) out[a.slice(2)] = argv[++i];
    else out._.push(a);
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const ORIGIN = (args.origin || process.env.BUILDERLEXICON_ORIGIN || DEFAULT_ORIGIN).replace(/\/+$/, '');

function usage(code) {
  const lines = [
    '__BUILDERLEXICON_NAME__ CLI — every data & AI term, shown live (' + ORIGIN + ')',
    '',
    'Commands:',
    '  search <keywords> [--domain <id>] [--voice <id>] [--limit <n>] [--offset <n>]   Search terms',
    '  get <slug>                                          Full term record',
    '  domains                                             List domains',
    '  reframe "<request>" [--max <n>]                     Map a vague request to precise terms',
    '  sharpen <file | -> [--domain <id>] [--max <n>]      Audit a draft spec for missing terms',
    '',
    'Flags: --json (raw JSON)  --origin <url> (default ' + DEFAULT_ORIGIN + ')',
  ];
  (code ? console.error : console.log)(lines.join('\n'));
  process.exit(code);
}

async function getJson(path) {
  const res = await fetch(ORIGIN + path, { headers: { accept: 'application/json' } });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = body && body.error ? body.error + (body.suggestions ? ' — did you mean: ' + body.suggestions.join(', ') : '') : 'HTTP ' + res.status;
    throw new Error(msg);
  }
  return body;
}

let rpcId = 0;
let protocolVersion = null;
async function mcp(message) {
  const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
  if (protocolVersion) headers['mcp-protocol-version'] = protocolVersion;
  const res = await fetch(ORIGIN + '/mcp', { method: 'POST', headers: headers, body: JSON.stringify(message) });
  if (res.status === 202) return null;
  if (!res.ok && res.status !== 400) throw new Error('MCP HTTP ' + res.status);
  const msg = await res.json();
  if (msg.error) throw new Error(msg.error.message);
  return msg.result;
}

async function callTool(name, toolArgs) {
  if (!protocolVersion) {
    // MCP lifecycle: initialize → notifications/initialized → requests with the negotiated version.
    const init = await mcp({ jsonrpc: '2.0', id: ++rpcId, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: '__BUILDERLEXICON_FILE__', version: '__BUILDERLEXICON_VERSION__' } } });
    protocolVersion = init.protocolVersion;
    await mcp({ jsonrpc: '2.0', method: 'notifications/initialized' });
  }
  const result = await mcp({ jsonrpc: '2.0', id: ++rpcId, method: 'tools/call', params: { name: name, arguments: toolArgs } });
  const text = result.content && result.content[0] ? result.content[0].text : '';
  if (result.isError) throw new Error(text);
  return result.structuredContent || JSON.parse(text);
}

function readDraft(src) {
  if (!src || src === '-') return readFileSync(0, 'utf8');
  return readFileSync(src, 'utf8');
}

function print(obj, human) {
  if (args.json) console.log(JSON.stringify(obj, null, 2));
  else console.log(human(obj));
}

async function main() {
  const cmd = args._[0];
  if (!cmd || args.help) usage(cmd ? 0 : 1);
  if (cmd === 'search') {
    const q = args._.slice(1).join(' ');
    if (!q) usage(1);
    const qs = new URLSearchParams({ q: q, limit: String(args.limit || 10), offset: String(args.offset || 0) });
    if (args.domain) qs.set('domain', args.domain);
    if (args.voice) qs.set('voice', args.voice);
    const data = await getJson('/api/terms.json?' + qs.toString());
    print({ count: data.count, total: data.total, hasMore: data.hasMore, terms: data.terms }, (d) =>
      d.terms.length
        ? d.terms.map((t) => t.slug.padEnd(30) + ' ' + t.term + '\n' + ' '.repeat(31) + t.short).join('\n') + (d.hasMore ? '\n… ' + (d.total - d.count) + ' more (use --offset)' : '')
        : 'No terms matched "' + q + '".',
    );
  } else if (cmd === 'get') {
    const slug = args._[1];
    if (!slug) usage(1);
    const t = await getJson('/api/terms/' + encodeURIComponent(slug) + '.json');
    print(t, (t) =>
      [
        t.term + '  (' + t.slug + ' · ' + t.domainName + ')',
        t.aka.length ? 'Also called: ' + t.aka.join(', ') : '',
        t.voiceLineage ? 'Lineage: ' + t.voiceLineage.primaryVoice : '',
        '',
        t.definition,
        '',
        'Typical values:',
        ...t.typicalValues.map((v) => '  • ' + v),
        'Implementation notes:',
        ...t.implementationNotes.map((v) => '  • ' + v),
        'Agent anti-patterns:',
        ...t.antiPatterns.map((v) => '  ✗ ' + v),
        'Related: ' + t.relatedTerms.join(', '),
        t.url,
      ].filter((l) => l !== null).join('\n'),
    );
  } else if (cmd === 'domains') {
    const d = await getJson('/api/domains.json');
    print(d, (d) => d.domains.map((x) => x.id.padEnd(30) + ' ' + String(x.termCount).padStart(2) + ' terms  ' + x.name).join('\n'));
  } else if (cmd === 'reframe') {
    const request = args._.slice(1).join(' ');
    if (!request) usage(1);
    const toolArgs = { request: request };
    if (args.max) toolArgs.maxTerms = Number(args.max);
    const r = await callTool('reframe_request', toolArgs);
    print(r, (r) => r.reframedPromptScaffold);
  } else if (cmd === 'sharpen') {
    const draft = readDraft(args._[1]);
    const toolArgs = { spec: draft };
    if (args.domain) toolArgs.focusDomain = args.domain;
    if (args.max) toolArgs.maxFindings = Number(args.max);
    const r = await callTool('sharpen_spec', toolArgs);
    print(r, (r) =>
      [
        'Covered: ' + (r.coveredTerms.map((c) => c.slug).join(', ') || 'none'),
        'Missing: ' + (r.missingCriticalTerms.map((m) => m.slug + ' (' + m.severity + ')').join(', ') || 'none'),
        'Anti-patterns: ' + (r.antiPatternFindings.map((f) => f.slug).join(', ') || 'none'),
        '',
        r.sharpenedChecklist,
      ].join('\n'),
    );
  } else {
    console.error('Unknown command: ' + cmd);
    usage(1);
  }
}

main().catch((err) => {
  console.error('error: ' + (err && err.message ? err.message : String(err)));
  process.exit(1);
});
`;
