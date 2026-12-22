import { handle } from '../src/router';
import { SKILL_MD_TEMPLATE } from '../src/content/skillMd';
import { TERMS } from '../src/data/terms';
import { DOMAINS } from '../src/data/domains';
import { MENU_MAX_DOMAINS, MENU_MAX_PICKS } from '../src/config/lookup';

const ORIGIN = 'https://builderlexicon.com';

/** CI gate for the slim, progressive-disclosure SKILL.md (spec §4). */
describe('/SKILL.md length & frontmatter gate', () => {
  let md = '';
  beforeAll(async () => {
    const res = await handle(new Request(`${ORIGIN}/SKILL.md`));
    expect(res.status).toBe(200);
    md = await res.text();
  });

  it('is served byte-for-byte from the verbatim spec template on the production origin', () => {
    expect(md).toBe(SKILL_MD_TEMPLATE);
  });

  it('carries the public Dave Kim byline with the davekim.dev homepage and no consulting link', () => {
    expect(md).toContain('- Built by Dave Kim · https://davekim.dev\n');
    expect(md).not.toContain('/work');
    expect(md).not.toContain('Consulting:');
    expect(md).not.toContain('David');
  });

  it('stays within 60 lines and 460 words', () => {
    expect(md.trimEnd().split('\n').length).toBeLessThanOrEqual(60);
    expect(md.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(460);
  });

  it('has valid YAML frontmatter with name: builderlexicon and a description', () => {
    const fm = md.match(/^---\n([\s\S]*?)\n---\n/);
    expect(fm).not.toBeNull();
    const fields = Object.fromEntries(fm![1].split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
    expect(Object.keys(fields)).toEqual(['name', 'description']);
    expect(fields.name).toBe('builderlexicon');
    expect(fields.description.length).toBeGreaterThan(40);
  });

  // Standing rule: agent-readable text never quotes term counts (they drift and force churn PRs).
  it('lists the domains without quoting any term count; agents call list_domains for live counts', () => {
    expect(md).toContain('## Domain Index');
    expect(md).toContain('Need live term counts? Call `list_domains`.');
    expect(md).not.toMatch(/\b\d[\d,]*\s+(?:live\s+|interactive\s+)?terms?\b/i);
    for (const d of DOMAINS) expect(md, d.id).not.toMatch(new RegExp('^\\d+\\. `' + d.id + '` — .+ \\(\\d+\\)$', 'm'));
  });

  it('tells agents the same lookup limits the tools enforce', () => {
    const words: Record<number, string> = { 1: 'one id', 2: 'one or two ids' };
    expect(md).toContain(`with the ${words[MENU_MAX_DOMAINS]} above`);
    expect(md).toContain(`Pick 0-${MENU_MAX_PICKS} `);
  });

  it('indexes every domain and the lookup loop, but dumps no term content inline', () => {
    for (const d of DOMAINS) expect(md, d.id).toContain(`\`${d.id}\``);
    for (const tool of ['ground_prompt', 'get_term', 'search_terms', 'audit_spec']) expect(md).toContain(tool);
    for (const t of TERMS) {
      expect(md.includes(t.definition), `${t.slug} definition inlined`).toBe(false);
      expect(md.includes(t.antiPatterns[0]), `${t.slug} anti-pattern inlined`).toBe(false);
      expect(md.includes(`\`${t.slug}\``), `${t.slug} listed inline`).toBe(false);
    }
  });
});
