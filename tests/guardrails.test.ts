import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, statSync } from 'node:fs';

// Tracked + untracked-but-not-ignored files (excludes node_modules, dist, the generated bundle).
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && existsSync(f) && statSync(f).isFile() && !/\.(png|jpe?g|gif|ico|woff2?)$/.test(f) && f !== 'package-lock.json');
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

  // v2 guardrail linter: public-pricing and sales-copy shapes anywhere in src/. Bare "pricing" stays legal
  // (spec §6 has Pricing & Retail lineage tags); priced offers, rate cards and plan tables do not.
  it('src/ has zero public pricing strings (rates, plan tables, priced packages)', () => {
    const pricing = [
      /\$\s?\d[\d,.]*k?\s*(\/|per)\s*(hr|hour|day|week|mo|month|yr|year|seat|user)\b/i,
      /\$\/(hr|hour|mo|month)\b/i,
      /\b(hourly|daily|day|monthly) rate\b/i,
      /\b(our|see|view) pricing\b|\bpricing (page|tables?|tiers?)\b/i, // "a customer's pricing plan" (SCD example) is domain content
      /\b(starting|starts) at \$\d/i,
      /\b(retainer|package|engagement) (from|at|for) \$\d/i,
      /\$\d[\d,]*\s*(flat fee|fixed fee|retainer)/i,
    ];
    for (const f of files.filter((x) => x.startsWith('src/'))) {
      const text = read(f);
      for (const re of pricing) expect(re.test(text), `${re} in ${f}`).toBe(false);
    }
  });

  it('contains zero mentions of the third forbidden name anywhere in the repo (weekday usage excepted)', () => {
    // Built by concatenation so this file does not match itself.
    const name = new RegExp(`\\b${['Sun', 'day'].join('')}\\b`, 'i');
    const weekday = /(mon|tues|wednes|thurs|fri|satur)day|weekend|weekday|day of week|dow\b/i;
    for (const f of files.filter((x) => x !== 'tests/guardrails.test.ts')) {
      read(f)
        .split('\n')
        .forEach((line, i) => {
          if (name.test(line)) expect(weekday.test(line), `${f}:${i + 1}: ${line.trim().slice(0, 80)}`).toBe(true);
        });
    }
  });

  it('author links in src/ are only the davekim.dev homepage; no booking or work-page links', () => {
    for (const f of files.filter((x) => x.startsWith('src/'))) {
      const text = read(f);
      expect(text.includes('cal.com'), `${f}: cal.com`).toBe(false);
      for (const m of text.matchAll(/https?:\/\/(?:www\.)?(davekim\.dev|cal\.com)[^\s'"`\\)\]]*/g)) {
        expect(['https://davekim.dev', 'https://davekim.dev/'], `${f}: ${m[0]}`).toContain(m[0].replace(/[.,;:]+$/, ''));
      }
    }
  });
});
