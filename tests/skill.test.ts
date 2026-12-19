import { handle } from '../src/router';
import { SKILL_MD_TEMPLATE } from '../src/content/skillMd';
import { TERMS } from '../src/data/terms';
import { DOMAINS } from '../src/data/domains';

const ORIGIN = 'https://datalexicon.dev';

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

  it('carries the public Dave Kim byline and only the work URL as its consulting link', () => {
    expect(md).toContain('Built by Dave Kim · Consulting: https://davekim.dev/work');
    expect(md).not.toContain('David');
  });

  it('stays within 60 lines and 460 words', () => {
    expect(md.trimEnd().split('\n').length).toBeLessThanOrEqual(60);
    expect(md.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(460);
  });

  it('has valid YAML frontmatter with name: datalexicon and a description', () => {
    const fm = md.match(/^---\n([\s\S]*?)\n---\n/);
    expect(fm).not.toBeNull();
    const fields = Object.fromEntries(fm![1].split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
    expect(Object.keys(fields)).toEqual(['name', 'description']);
    expect(fields.name).toBe('datalexicon');
    expect(fields.description.length).toBeGreaterThan(40);
  });

  // The domain index is hand-maintained text (v3 spec §4.1: counts change as batches land); it must state live counts.
  it('states the live total and per-domain term counts in the 12-domain index', () => {
    const counts = DOMAINS.map((d) => md.match(new RegExp(`^\\d+\\. \`${d.id}\` — .+ \\((\\d+)\\)$`, 'm'))?.[1]);
    expect(counts.map(Number)).toEqual(DOMAINS.map((d) => TERMS.filter((t) => t.domain === d.id).length));
    expect(md).toContain(`## 12-Domain Index (${TERMS.length} Terms)`);
  });

  it('indexes the 12 domains and the lookup loop, but dumps no term content inline', () => {
    for (const d of DOMAINS) expect(md, d.id).toContain(`\`${d.id}\``);
    for (const tool of ['reframe_request', 'get_term', 'search_terms', 'sharpen_spec']) expect(md).toContain(tool);
    for (const t of TERMS) {
      expect(md.includes(t.definition), `${t.slug} definition inlined`).toBe(false);
      expect(md.includes(t.antiPatterns[0]), `${t.slug} anti-pattern inlined`).toBe(false);
      expect(md.includes(`\`${t.slug}\``), `${t.slug} listed inline`).toBe(false);
    }
  });
});
