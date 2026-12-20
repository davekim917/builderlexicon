// BuilderLexicon plugin for OpenCode v2: registers the remote MCP server and the bundled
// builderlexicon skill. Zero dependencies on purpose: a Git-installed plugin directory has no
// node_modules, so this is a plain { id, setup } object rather than Plugin.define from @opencode/plugin.
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ID = 'builderlexicon';
const MCP_URL = 'https://builderlexicon.com/mcp';
const here = dirname(fileURLToPath(import.meta.url));
// A Git `::path:` install packs only this directory, so the synced copy beside this file comes first;
// in a full checkout the repo-root skill (shared with the other harnesses) is the fallback.
const SKILL_CANDIDATES = [resolve(here, 'SKILL.md'), resolve(here, '../../skills/builderlexicon/SKILL.md')];

function frontmatter(text) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  if (!block) throw new Error('SKILL.md has no frontmatter');
  const fields = {};
  for (const line of block[1].split(/\r?\n/)) {
    const m = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (m) fields[m[1]] = m[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  if (!fields.name || !fields.description) throw new Error('SKILL.md frontmatter lacks name or description');
  return fields;
}

async function loadSkill() {
  const misses = [];
  for (const path of SKILL_CANDIDATES) {
    let content;
    try {
      content = await readFile(path, 'utf8');
    } catch (error) {
      misses.push(`${path}: ${error.code ?? error.message}`);
      continue;
    }
    const { name, description } = frontmatter(content);
    return { id: ID, name, description, path, content };
  }
  throw new Error(`SKILL.md not found (${misses.join('; ')})`);
}

export default {
  id: ID,
  async setup(ctx) {
    // Read before registering: transform callbacks are synchronous and replayed on every rebuild.
    let skill;
    try {
      skill = await loadSkill();
    } catch (error) {
      console.error(`[builderlexicon] skill not registered; the MCP server still is: ${error instanceof Error ? error.message : error}`);
    }

    await ctx.mcp.transform((editor) => {
      if (editor.get(ID) === undefined) editor.set(ID, { type: 'remote', url: MCP_URL });
    });
    await ctx.skill.transform((editor) => {
      if (skill && editor.get(ID) === undefined) editor.add({ ...skill });
    });
  },
};
