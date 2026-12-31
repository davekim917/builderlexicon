import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { handle } from '../src/router';

/** Plugin packaging contract: one skill + one remote MCP server, installable from the repo root in every harness. */
const ROOT = resolve(__dirname, '..');
const NAME = 'builderlexicon';
const MCP_URL = 'https://builderlexicon.com/mcp';
const SKILL_PATH = 'skills/builderlexicon/SKILL.md';
const OPENCODE_DIR = 'opencode/builderlexicon';

const read = (rel: string) => readFileSync(resolve(ROOT, rel), 'utf8');
const json = (rel: string) => JSON.parse(read(rel));
const isDir = (rel: string) => existsSync(resolve(ROOT, rel)) && statSync(resolve(ROOT, rel)).isDirectory();
const isFile = (rel: string) => existsSync(resolve(ROOT, rel)) && statSync(resolve(ROOT, rel)).isFile();

describe('bundled SKILL.md', () => {
  it('both committed copies are byte-identical to the production /SKILL.md response', async () => {
    const res = await handle(new Request('https://builderlexicon.com/SKILL.md'));
    expect(res.status).toBe(200);
    const served = await res.text();
    expect(read(SKILL_PATH)).toBe(served);
    expect(read(`${OPENCODE_DIR}/SKILL.md`)).toBe(served);
  });
});

describe('plugin manifests', () => {
  const claude = json('.claude-plugin/plugin.json');
  const claudeMarket = json('.claude-plugin/marketplace.json');
  const codex = json('.codex-plugin/plugin.json');
  const codexMarket = json('.agents/plugins/marketplace.json');
  const agy = json('.antigravity-plugin/plugin.json');
  const opencodePkg = json(`${OPENCODE_DIR}/package.json`);

  it('name the plugin builderlexicon, credit Dave Kim, and carry one version everywhere', () => {
    const entries = [claudeMarket.plugins, codexMarket.plugins].map((list: { name: string }[]) => {
      expect(list).toHaveLength(1);
      return list[0];
    });
    const versions = new Set([claude, codex, agy, ...entries].map((m) => m.version));
    for (const m of [claude, codex, agy, ...entries]) expect(m.name).toBe(NAME);
    expect([...versions]).toEqual([claude.version]);
    expect(opencodePkg.version).toBe(claude.version);
    expect(claude.version).toMatch(/^\d+\.\d+\.\d+$/);
    for (const m of [claude, codex, agy]) expect(m.author).toEqual({ name: 'Dave Kim' });
    expect(claudeMarket.owner).toEqual({ name: 'Dave Kim' });
    expect(codex.interface.developerName).toBe('Dave Kim');
    expect(opencodePkg.author).toBe('Dave Kim');
  });

  it('marketplaces install from the repo root', () => {
    expect(claudeMarket.plugins[0].source).toBe('./');
    expect(codexMarket.plugins[0].source).toEqual({ source: 'local', path: './' });
    expect(codexMarket.plugins[0].policy).toEqual({ installation: 'AVAILABLE', authentication: 'ON_INSTALL' });
    expect(claudeMarket.name).toBe(codexMarket.name);
  });

  it('referenced skill dirs and MCP config exist and resolve to the bundled skill', () => {
    for (const p of claude.skills as string[]) expect(isDir(p), p).toBe(true);
    expect(isDir(codex.skills)).toBe(true);
    expect(isFile(codex.mcpServers)).toBe(true);
    for (const dir of [...claude.skills, codex.skills]) expect(isFile(join(dir, 'builderlexicon', 'SKILL.md'))).toBe(true);
  });

  it('every MCP config points at the production endpoint', () => {
    const claudeMcp = json('.mcp.json').mcpServers;
    expect(Object.keys(claudeMcp)).toEqual([NAME]);
    expect(claudeMcp[NAME]).toEqual({ type: 'http', url: MCP_URL });
    expect(json(codex.mcpServers).mcpServers[NAME].url).toBe(MCP_URL);
    const agyMcp = json('mcp_config.json').mcpServers;
    expect(Object.keys(agyMcp)).toEqual([NAME]);
    // agy loads tools lazily unless told otherwise, and then has to read files before it can call one.
    expect(agyMcp[NAME]).toEqual({ url: MCP_URL, tools: { ground_prompt: { eager: true } } });
  });

  it('agy gets a rule in every session that names the server and the tool it loads up front', () => {
    const rule = read('rules/AGENTS.md');
    const [[server, { tools }]] = Object.entries(json('mcp_config.json').mcpServers as Record<string, { tools: object }>);
    expect(rule).toContain(`\`${server}\` MCP server`);
    for (const tool of Object.keys(tools)) expect(rule).toContain(`\`${tool}\``);
    // agy reads frontmatter as a trigger condition; without any, the file is always on.
    expect(rule.startsWith('---')).toBe(false);
  });

  it('OpenCode package resolves its entry point to index.js', () => {
    expect(opencodePkg.exports).toEqual({ '.': './index.js' });
  });

  it('ships no root plugin.json or mcp.json (they collide with other tools)', () => {
    expect(existsSync(resolve(ROOT, 'plugin.json'))).toBe(false);
    expect(existsSync(resolve(ROOT, 'mcp.json'))).toBe(false);
  });
});

type Skill = { id: string; name: string; description: string; path: string; content: string };
type Server = Record<string, unknown>;
type Plugin = { id: string; setup(ctx: unknown): Promise<unknown> };

/** Mock editors expose only the public SkillEditor / MCPEditor surface; transforms are replayed onto them. */
async function runSetup(plugin: Plugin, seed: { skills?: Skill[]; servers?: [string, Server][] } = {}) {
  const transforms: { skill: ((e: unknown) => void)[]; mcp: ((e: unknown) => void)[] } = { skill: [], mcp: [] };
  const ctx = {
    skill: { transform: async (cb: (e: unknown) => void) => void transforms.skill.push(cb) },
    mcp: { transform: async (cb: (e: unknown) => void) => void transforms.mcp.push(cb) },
  };
  await plugin.setup(ctx);
  const skills = new Map((seed.skills ?? []).map((s) => [s.id, s]));
  const servers = new Map(seed.servers ?? []);
  const skillEditor = Object.freeze({
    list: () => [...skills.values()],
    get: (id: string) => skills.get(id),
    add: (s: Skill) => void skills.set(s.id, s),
    update: (id: string, fn: (s: Skill) => void) => fn(skills.get(id)!),
    remove: (id: string) => void skills.delete(id),
  });
  const mcpEditor = Object.freeze({
    list: () => [...servers.entries()],
    get: (name: string) => servers.get(name),
    set: (name: string, cfg: Server) => void servers.set(name, cfg),
    update: (name: string, fn: (c: Server) => void) => fn(servers.get(name)!),
    remove: (name: string) => void servers.delete(name),
  });
  // Replay twice: OpenCode rebuilds state by replaying every transform, so callbacks must be repeatable.
  for (let i = 0; i < 2; i++) {
    for (const cb of transforms.skill) cb(skillEditor);
    for (const cb of transforms.mcp) cb(mcpEditor);
  }
  return { transforms, skills, servers };
}

const importPlugin = async (file: string): Promise<Plugin> => (await import(pathToFileURL(file).href + `?t=${Date.now()}`)).default;

describe('OpenCode v2 plugin', () => {
  it('registers the remote MCP server and the bundled skill with its frontmatter', async () => {
    const plugin = await importPlugin(resolve(ROOT, OPENCODE_DIR, 'index.js'));
    expect(plugin.id).toBe(NAME);
    const { transforms, skills, servers } = await runSetup(plugin);
    expect(transforms.skill).toHaveLength(1);
    expect(transforms.mcp).toHaveLength(1);
    expect([...servers.entries()]).toEqual([[NAME, { type: 'remote', url: MCP_URL }]]);
    const skill = skills.get(NAME)!;
    expect(skill.content).toBe(read(SKILL_PATH));
    expect(skill.name).toBe('builderlexicon');
    expect(skill.description).toMatch(/^Look up exact data, analytics, ML, AI, and software engineering vocabulary/);
    expect(isFile(skill.path) && readFileSync(skill.path, 'utf8')).toBe(read(SKILL_PATH));
    // The adjacent synced copy (candidate 0) wins over the repo-root fallback.
    expect(skill.path).toBe(resolve(ROOT, OPENCODE_DIR, 'SKILL.md'));
    expect([...skills.keys()]).toEqual([NAME]);
  });

  it('loads the skill from the adjacent SKILL.md when only the plugin directory is installed', async () => {
    // Simulates a Git `::path:` install: only opencode/builderlexicon is present. Nesting keeps the
    // repo-root fallback path (../../skills/...) inside the empty temp tree, so it cannot resolve.
    const root = realpathSync(mkdtempSync(join(tmpdir(), 'bl-opencode-path-')));
    const dir = join(root, 'a', 'b', NAME);
    try {
      mkdirSync(dir, { recursive: true });
      cpSync(resolve(ROOT, OPENCODE_DIR), dir, { recursive: true });
      expect(existsSync(join(root, 'a', 'skills'))).toBe(false);
      const plugin = await importPlugin(join(dir, 'index.js'));
      const { skills, servers } = await runSetup(plugin);
      const skill = skills.get(NAME)!;
      expect(skill.path).toBe(join(dir, 'SKILL.md'));
      expect(skill.content).toBe(read(SKILL_PATH));
      expect(servers.get(NAME)).toEqual({ type: 'remote', url: MCP_URL });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('does not override a server or skill the user already configured', async () => {
    const plugin = await importPlugin(resolve(ROOT, OPENCODE_DIR, 'index.js'));
    const mine: Skill = { id: NAME, name: NAME, description: 'my own', path: '/x/SKILL.md', content: 'mine' };
    const myServer = { type: 'remote', url: 'https://example.test/mcp', disabled: true };
    const { skills, servers } = await runSetup(plugin, { skills: [mine], servers: [[NAME, myServer]] });
    expect(skills.get(NAME)).toBe(mine);
    expect(servers.get(NAME)).toBe(myServer);
  });

  it('still registers the MCP server and logs, without throwing, when SKILL.md is missing', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'bl-opencode-'));
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      copyFileSync(resolve(ROOT, OPENCODE_DIR, 'index.js'), join(dir, 'index.mjs'));
      const plugin = await importPlugin(join(dir, 'index.mjs'));
      const { transforms, skills, servers } = await runSetup(plugin);
      expect(transforms.skill).toHaveLength(1);
      expect(skills.size).toBe(0);
      expect(servers.get(NAME)).toEqual({ type: 'remote', url: MCP_URL });
      expect(errors).toHaveBeenCalledWith(expect.stringMatching(/^\[builderlexicon\] skill not registered.*SKILL\.md not found/));
    } finally {
      errors.mockRestore();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
