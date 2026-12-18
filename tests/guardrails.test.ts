import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

// Tracked + untracked-but-not-ignored files (excludes node_modules, dist, the generated bundle).
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && existsSync(f) && !/\.(png|jpe?g|gif|ico|woff2?)$/.test(f) && f !== 'package-lock.json');
const read = (f: string) => readFileSync(f, 'utf8');

describe('repo guardrails', () => {
  it('scans a real file list', () => {
    expect(files).toContain('src/data/terms.ts');
    expect(files).toContain('README.md');
  });

  it('contains zero confidential employer/client names anywhere in the repo', () => {
    // Built by concatenation so this file does not match itself.
    const forbidden = [['Madison', 'Reed'].join(' '), ['madison', 'reed'].join(''), ['madison', 'reed'].join('-'), ['Illy', 'sium'].join('')];
    for (const f of files) {
      const text = read(f).toLowerCase();
      for (const name of forbidden) expect(text.includes(name.toLowerCase()), `${name} in ${f}`).toBe(false);
    }
  });

  it('never uses the old working name as the brand (the term "Table Grain" is fine)', () => {
    const brandPatterns = [
      /\bGrain (MCP|CLI|Data & AI|lexicon|server)\b/,
      /\bgrain\.(mjs|dev|tools)\b/,
      /grain:hearted/,
      /name: grain-/,
      /mcp add (--transport http )?grain\b/,
      /"grain"\s*:\s*\{\s*"url"/,
      /usegrain|getgrain/,
    ];
    // This file necessarily contains the patterns themselves.
    for (const f of files.filter((x) => x !== 'tests/guardrails.test.ts')) for (const re of brandPatterns) expect(re.test(read(f)), `${re} in ${f}`).toBe(false);
  });

  it('publishes no pricing or testimonials in the app source', () => {
    for (const f of files.filter((x) => x.startsWith('src/'))) {
      expect(/\$\d+\s*\/\s*(mo|month|hr|hour)\b|per hour|hourly rate|testimonial/i.test(read(f)), f).toBe(false);
    }
  });
});
