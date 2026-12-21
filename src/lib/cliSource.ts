import { BRAND } from '../config/brand';

/**
 * Source of the zero-dependency CLI. One source, two delivery channels:
 * - the Worker serves it at /cli/builderlexicon.mjs, rendered per request with the serving origin, so a
 *   preview deployment's CLI talks to that preview;
 * - scripts/sync-cli-package.mjs renders it with the production origin into packages/cli/bin/builderlexicon.mjs
 *   (the "builderlexicon" npm package). CI fails if the committed binary drifts from this source.
 * Written without backticks or dollar-brace so it can live inside a template literal.
 */
export const CLI_SOURCE = String.raw`#!/usr/bin/env node
// __BUILDERLEXICON_NAME__ CLI v__BUILDERLEXICON_VERSION__ — zero dependencies, Node 18+.
// Usage: __BUILDERLEXICON_SLUG__ <command> [args] [flags]   (or: node __BUILDERLEXICON_FILE__ <command> ...)
//   search <keywords> [--domain <id>] [--voice <id>] [--limit <n>] [--offset <n>]
//   get <slug>
//   domains
//   ground "<vague request>" [--concepts "<c1, c2>"] [--[no-]companions] [--max <n>]   (alias: reframe)
//   audit <file.md | -> [--domain <id>] [--max <n>]   (alias: sharpen; reads the draft from a file or stdin)
// Flags: --json  --origin <url>  --help/-h  --version/-v   Env: BUILDERLEXICON_ORIGIN
import { readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_ORIGIN = '__BUILDERLEXICON_ORIGIN__';
const PACKAGE_NAME = '__BUILDERLEXICON_SLUG__';
const BAKED_VERSION = '__BUILDERLEXICON_VERSION__';
const BOOLEAN_FLAGS = ['json', 'help', 'version', 'companions', 'no-companions'];
const VALUE_FLAGS = ['domain', 'voice', 'limit', 'offset', 'max', 'concepts', 'origin'];
const NUMERIC_FLAGS = ['limit', 'offset', 'max'];
const GLOBAL_FLAGS = ['json', 'help', 'version', 'origin'];
// Null-prototype maps: a positional such as "constructor" or "toString" must never resolve to an inherited key.
const SHORT_FLAGS = Object.assign(Object.create(null), { '-h': 'help', '-v': 'version' });
const COMMAND_FLAGS = Object.assign(Object.create(null), {
  search: ['domain', 'voice', 'limit', 'offset'],
  get: [],
  domains: [],
  ground: ['max', 'concepts', 'companions', 'no-companions'],
  audit: ['domain', 'max'],
  reframe: ['max', 'concepts', 'companions', 'no-companions'],
  sharpen: ['domain', 'max'],
});

class CliError extends Error {}

// Installed from npm, the package.json next to bin/ is the version of record. The single-file download
// has no package.json of ours beside it and falls back to the version baked in when it was served.
function readOwnPackage() {
  try {
    const here = dirname(realpathSync(fileURLToPath(import.meta.url)));
    const pkg = JSON.parse(readFileSync(join(here, '..', 'package.json'), 'utf8'));
    if (pkg && pkg.name === PACKAGE_NAME && pkg.bin && pkg.bin[PACKAGE_NAME] && typeof pkg.version === 'string') return pkg;
  } catch (err) {
    // No adjacent package.json (single-file download): use the baked version.
  }
  return null;
}

const OWN_PACKAGE = readOwnPackage();
const VERSION = OWN_PACKAGE ? OWN_PACKAGE.version : BAKED_VERSION;
const PROG = OWN_PACKAGE ? PACKAGE_NAME : 'node ' + basename(process.argv[1] || '__BUILDERLEXICON_FILE__');

function parseArgs(argv) {
  const out = { _: [], json: false, errors: [], seen: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--') {
      out._.push(...argv.slice(i + 1));
      break;
    }
    if (!a.startsWith('-') || a === '-') {
      out._.push(a);
      continue;
    }
    if (SHORT_FLAGS[a]) {
      out[SHORT_FLAGS[a]] = true;
      continue;
    }
    if (!a.startsWith('--')) {
      out.errors.push('unknown option: ' + a);
      continue;
    }
    const eq = a.indexOf('=');
    const name = eq === -1 ? a.slice(2) : a.slice(2, eq);
    if (BOOLEAN_FLAGS.includes(name)) {
      out.seen.push(name);
      if (eq !== -1) out.errors.push('option --' + name + ' does not take a value');
      else out[name] = true;
    } else if (VALUE_FLAGS.includes(name)) {
      out.seen.push(name);
      let value = eq === -1 ? argv[i + 1] : a.slice(eq + 1);
      if (eq === -1) {
        // A following flag is not a value, but a negative number for a numeric flag is (intFlag then rejects it).
        const isFlag = value !== undefined && value.startsWith('-') && value !== '-' && !(NUMERIC_FLAGS.includes(name) && /^-\d/.test(value));
        if (value === undefined || isFlag) value = '';
        else i++;
      }
      if (!value) out.errors.push('option --' + name + ' requires a value');
      else out[name] = value;
    } else {
      out.errors.push('unknown option: --' + name);
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const RAW_ORIGIN = args.origin || process.env.BUILDERLEXICON_ORIGIN || DEFAULT_ORIGIN;
let ORIGIN = RAW_ORIGIN.replace(/\/+$/, '');

function usageText() {
  return [
    '__BUILDERLEXICON_NAME__ CLI v' + VERSION + ' — precise data, AI & software engineering vocabulary, from your terminal',
    '',
    'Usage: ' + PROG + ' <command> [args] [flags]',
    '',
    'Commands:',
    '  search <keywords> [--domain <id>] [--voice <id>] [--limit <n>] [--offset <n>]   Search terms',
    '  get <slug>                                          Full term record',
    '  domains                                             List domains',
    '  ground "<request>" [--concepts "<c1, c2>"] [--[no-]companions] [--max <n>]   Ground a vague request in precise terms (alias: reframe)',
    '  audit <file | -> [--domain <id>] [--max <n>]        Audit a draft spec for missing terms (- reads stdin; alias: sharpen)',
    '',
    'Flags:',
    '  --json            Print raw JSON (all commands)',
    '  --origin <url>    API origin (default ' + DEFAULT_ORIGIN + '; env BUILDERLEXICON_ORIGIN)',
    '  -h, --help        Show this help',
    '  -v, --version     Show the version',
    ...(OWN_PACKAGE ? ['', 'Installed globally (npm i -g ' + PACKAGE_NAME + '), blexi is a short alias for ' + PACKAGE_NAME + '.'] : []),
    '',
    'Exit codes: 0 success, 1 error (bad arguments, not found, network failure).',
  ].join('\n');
}

function fail(message) {
  throw new CliError(message + "\nRun '" + PROG + " --help' for usage.");
}

function resolveOrigin() {
  const source = args.origin ? '--origin' : process.env.BUILDERLEXICON_ORIGIN ? 'BUILDERLEXICON_ORIGIN' : 'default origin';
  let url;
  try {
    url = new URL(RAW_ORIGIN);
  } catch (err) {
    url = null;
  }
  if (!url || (url.protocol !== 'http:' && url.protocol !== 'https:')) {
    throw new CliError('invalid ' + source + ': ' + JSON.stringify(RAW_ORIGIN) + ' (expected an http(s) URL such as ' + DEFAULT_ORIGIN + ')');
  }
  ORIGIN = url.origin + url.pathname.replace(/\/+$/, '');
}

function intFlag(name) {
  const v = args[name];
  if (v === undefined) return undefined;
  if (!/^\d+$/.test(v)) fail('option --' + name + ' must be a non-negative integer (got ' + JSON.stringify(v) + ')');
  return Number(v);
}

async function request(url, init) {
  try {
    return await fetch(url, init);
  } catch (err) {
    const cause = err && err.cause ? err.cause.code || err.cause.message : err && err.message;
    throw new CliError('could not reach ' + ORIGIN + (cause ? ' (' + cause + ')' : ''));
  }
}

function listText(v) {
  return Array.isArray(v) ? v.join(', ') : String(v);
}

async function getJson(path) {
  const res = await request(ORIGIN + path, { headers: { accept: 'application/json' } });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    let msg = 'HTTP ' + res.status + ' from ' + ORIGIN + path;
    if (body && body.error) {
      msg = body.error;
      if (body.allowed) msg += ' (allowed: ' + listText(body.allowed) + ')';
      if (body.suggestions && body.suggestions.length) msg += ' — did you mean: ' + listText(body.suggestions);
    }
    throw new CliError(msg);
  }
  if (body === null) throw new CliError('unexpected non-JSON response from ' + ORIGIN + path);
  return body;
}

let rpcId = 0;
let protocolVersion = null;
async function mcp(message) {
  const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
  if (protocolVersion) headers['mcp-protocol-version'] = protocolVersion;
  const res = await request(ORIGIN + '/mcp', { method: 'POST', headers: headers, body: JSON.stringify(message) });
  if (res.status === 202) return null;
  if (!res.ok && res.status !== 400) throw new CliError('MCP HTTP ' + res.status + ' from ' + ORIGIN + '/mcp');
  const msg = await res.json().catch(() => null);
  if (!msg) throw new CliError('unexpected non-JSON response from ' + ORIGIN + '/mcp');
  if (msg.error) throw new CliError(msg.error.message);
  return msg.result;
}

async function callTool(name, toolArgs) {
  if (!protocolVersion) {
    // MCP lifecycle: initialize → notifications/initialized → requests with the negotiated version.
    const init = await mcp({ jsonrpc: '2.0', id: ++rpcId, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: '__BUILDERLEXICON_FILE__', version: VERSION } } });
    protocolVersion = init.protocolVersion;
    await mcp({ jsonrpc: '2.0', method: 'notifications/initialized' });
  }
  const result = await mcp({ jsonrpc: '2.0', id: ++rpcId, method: 'tools/call', params: { name: name, arguments: toolArgs } });
  const text = result.content && result.content[0] ? result.content[0].text : '';
  if (result.isError) throw new CliError(toolErrorMessage(result, text));
  return result.structuredContent || JSON.parse(text);
}

// A tool error payload can echo the tool's whole inputSchema; print only what a person needs to fix the call.
function toolErrorMessage(result, text) {
  let payload = result.structuredContent;
  if (!payload || typeof payload !== 'object') {
    try {
      payload = JSON.parse(text);
    } catch (err) {
      payload = null;
    }
  }
  if (!payload || typeof payload !== 'object') return text || 'tool call failed';
  const prefix = payload.tool ? payload.tool + ': ' : '';
  if (Array.isArray(payload.problems) && payload.problems.length) return prefix + 'invalid arguments: ' + payload.problems.join('; ');
  if (typeof payload.message === 'string' && payload.message) return payload.message;
  if (typeof payload.error === 'string' && payload.error) return prefix + payload.error;
  return text || 'tool call failed';
}

function readDraft(src, cmd) {
  if (!src || src === '-') {
    if (!src && process.stdin.isTTY) fail(cmd + ' needs a draft: pass a file path, or "-" and pipe the draft on stdin');
    return readFileSync(0, 'utf8');
  }
  try {
    return readFileSync(src, 'utf8');
  } catch (err) {
    throw new CliError('cannot read ' + src + ': ' + (err && err.code ? err.code : String(err)));
  }
}

function print(obj, human) {
  if (args.json) console.log(JSON.stringify(obj, null, 2));
  else console.log(human(obj));
}

function checkCommandFlags(cmd) {
  for (const name of args.seen) {
    if (!GLOBAL_FLAGS.includes(name) && !COMMAND_FLAGS[cmd].includes(name)) fail('option --' + name + ' is not supported by ' + cmd);
  }
}

function maxPositionals(cmd, n) {
  if (args._.length - 1 > n) fail('unexpected argument for ' + cmd + ': ' + args._.slice(n + 1).join(' '));
}

async function main() {
  if (args.help) {
    console.log(usageText());
    return;
  }
  if (args.version) {
    console.log(VERSION);
    return;
  }
  if (args.errors.length) fail(args.errors[0]);
  const cmd = args._[0];
  if (!cmd) {
    console.error(usageText());
    process.exitCode = 1;
    return;
  }
  if (!COMMAND_FLAGS[cmd]) fail('unknown command: ' + cmd);
  checkCommandFlags(cmd);
  resolveOrigin();
  if (cmd === 'search') {
    const q = args._.slice(1).join(' ');
    if (!q) fail('search needs keywords');
    const limit = intFlag('limit');
    if (limit === 0) fail('option --limit must be at least 1');
    const offset = intFlag('offset') || 0;
    const qs = new URLSearchParams({ q: q, limit: String(limit === undefined ? 10 : limit), offset: String(offset) });
    if (args.domain) qs.set('domain', args.domain);
    if (args.voice) qs.set('voice', args.voice);
    const data = await getJson('/api/terms.json?' + qs.toString());
    print({ count: data.count, total: data.total, hasMore: data.hasMore, terms: data.terms }, (d) =>
      d.terms.length
        ? d.terms.map((t) => t.slug.padEnd(30) + ' ' + t.term + '\n' + ' '.repeat(31) + t.short).join('\n') + (d.hasMore ? '\n… ' + (d.total - offset - d.count) + ' more (use --offset)' : '')
        : 'No terms matched "' + q + '".',
    );
  } else if (cmd === 'get') {
    const slug = args._[1];
    if (!slug) fail('get needs a slug');
    maxPositionals(cmd, 1);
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
    maxPositionals(cmd, 0);
    const d = await getJson('/api/domains.json');
    print(d, (d) => d.domains.map((x) => x.id.padEnd(30) + ' ' + String(x.termCount).padStart(2) + ' terms  ' + x.name).join('\n'));
  } else if (cmd === 'ground' || cmd === 'reframe') {
    const request = args._.slice(1).join(' ');
    if (!request) fail(cmd + ' needs a request');
    if (args.companions && args['no-companions']) fail('cannot combine --companions and --no-companions');
    const toolArgs = { request: request };
    const max = intFlag('max');
    if (max !== undefined) toolArgs.maxTerms = max;
    if (args.concepts !== undefined) {
      const concepts = args.concepts.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);
      if (!concepts.length) fail('option --concepts requires at least one concept');
      toolArgs.concepts = concepts;
    }
    if (args.companions) toolArgs.includeCompanions = true;
    else if (args['no-companions']) toolArgs.includeCompanions = false;
    const r = await callTool(cmd === 'ground' ? 'ground_prompt' : 'reframe_request', toolArgs);
    print(r, (r) => r.reframedPromptScaffold);
  } else if (cmd === 'audit' || cmd === 'sharpen') {
    maxPositionals(cmd, 1);
    const max = intFlag('max');
    const draft = readDraft(args._[1], cmd);
    if (!draft.trim()) fail(cmd + ' needs a non-empty draft');
    const toolArgs = { spec: draft };
    if (args.domain) toolArgs.focusDomain = args.domain;
    if (max !== undefined) toolArgs.maxFindings = max;
    const r = await callTool(cmd === 'audit' ? 'audit_spec' : 'sharpen_spec', toolArgs);
    print(r, (r) =>
      [
        'Covered: ' + (r.coveredTerms.map((c) => c.slug).join(', ') || 'none'),
        'Missing: ' + (r.missingCriticalTerms.map((m) => m.slug + ' (' + m.severity + ')').join(', ') || 'none'),
        'Anti-patterns: ' + (r.antiPatternFindings.map((f) => f.slug).join(', ') || 'none'),
        '',
        r.sharpenedChecklist,
      ].join('\n'),
    );
  }
}

main().catch((err) => {
  // CliError messages are written for humans; anything else is an unexpected failure, still reported without a stack.
  console.error('error: ' + (err && err.message ? err.message : String(err)));
  process.exitCode = 1;
});
`;

/** Renders the CLI bound to an origin, with brand values filled in. Shared by the Worker route and the npm sync script. */
export function renderCliScript(origin: string): string {
  return CLI_SOURCE.replace(/__BUILDERLEXICON_ORIGIN__/g, origin)
    .replace(/__BUILDERLEXICON_NAME__/g, BRAND.name)
    .replace(/__BUILDERLEXICON_SLUG__/g, BRAND.slug)
    .replace(/__BUILDERLEXICON_FILE__/g, BRAND.cliFile)
    .replace(/__BUILDERLEXICON_VERSION__/g, BRAND.version);
}
