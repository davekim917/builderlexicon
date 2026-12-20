// Writes the plugin's bundled skill from SKILL_MD_TEMPLATE in src/content/skillMd.ts: the same text the
// Worker serves at https://builderlexicon.com/SKILL.md. Two committed copies: skills/builderlexicon/ for
// Claude Code, Codex and agy, and opencode/builderlexicon/ because a Git `::path:` install of the
// OpenCode plugin contains only that directory.
// Usage: node scripts/sync-plugin-skill.mjs          (rewrite the committed copy)
//        node scripts/sync-plugin-skill.mjs --check  (exit 1 if the committed copy has drifted)
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = 'src/content/skillMd.ts';
const TARGETS = ['skills/builderlexicon/SKILL.md', 'opencode/builderlexicon/SKILL.md'];
const check = process.argv.includes('--check');

const out = await build({ entryPoints: [resolve(root, SOURCE)], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'warning' });
const { SKILL_MD_TEMPLATE } = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
if (typeof SKILL_MD_TEMPLATE !== 'string' || !SKILL_MD_TEMPLATE.startsWith('---\n')) {
  console.error(`[plugin-skill] ${SOURCE} did not export a SKILL_MD_TEMPLATE string with frontmatter`);
  process.exit(1);
}

let drifted = 0;
for (const rel of TARGETS) {
  const target = resolve(root, rel);
  const current = existsSync(target) ? readFileSync(target, 'utf8') : null;
  if (current === SKILL_MD_TEMPLATE) {
    console.log(`[plugin-skill] ${rel} matches ${SOURCE}`);
  } else if (check) {
    drifted++;
    console.error(`[plugin-skill] ${rel} ${current === null ? 'is missing' : `has drifted from ${SOURCE} (the served /SKILL.md)`}.`);
  } else {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, SKILL_MD_TEMPLATE);
    console.log(`[plugin-skill] wrote ${rel} from ${SOURCE}`);
  }
}
if (drifted) {
  console.error(`[plugin-skill] Fix: npm run plugin:sync-skill, then commit ${TARGETS.join(' and ')}.`);
  process.exit(1);
}
