// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { handle } from '../src/router';
import { DISCIPLINES, DOMAINS, SPOTLIGHT_DOMAINS, domainsByDiscipline, getDiscipline } from '../src/data/domains';
import { HeroDomains } from '../src/app/components/Hero';
import { FilterBar } from '../src/app/components/Lexicon';
import { SYNTHESIS_LABELS, SYNTHESIS_MODES, buildSynthesisPrompt, detectSynthesisMode } from '../src/lib/lexicon';
import type { DomainSlug } from '../src/data/types';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const ORIGIN = 'https://builderlexicon.com';

let root: Root | null = null;
let host: HTMLElement | null = null;
async function render(node: React.ReactNode) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}

afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  host?.remove();
  root = null;
  host = null;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** Product decision: the core domains builders reach for today lead the hero; the rest are specialist. */
const SPOTLIGHT_IDS: DomainSlug[] = [
  'machine-learning-deep-learning',
  'ai-engineering-llms',
  'agentic-systems-evals',
  'frontend-ui-engineering',
  'backend-apis-architecture',
  'systems-design-infra',
  'security-appsec',
  'product-management',
  'ui-ux-design',
  'data-engineering',
  'analytics-engineering',
  'statistics-experimentation-causal',
  'product-behavior-analytics',
];
const SPECIALIST_IDS: DomainSlug[] = [
  'data-modeling-architecture',
  'data-governance-contracts-quality',
  'forecasting-time-series',
  'customer-segmentation-churn-clv',
  'ecommerce-retail-marketing-analytics',
  'financial-analysis-investing',
  'algorithmic-quant-trading',
  'ai-image-video-generation',
  'ontology-knowledge-graphs',
  'motion-visual-design',
  'data-visualization',
  'game-dev-graphics',
];

describe('DISCIPLINES registry', () => {
  it('registers the five top-level disciplines in browse order and resolves each domain to one of them', () => {
    expect(DISCIPLINES.map((d) => d.id)).toEqual(['ai-agents', 'software-security', 'product-design', 'data-analytics', 'finance-quant']);
    for (const d of DOMAINS) expect(getDiscipline(d.discipline), d.id).toBeDefined();
    expect(getDiscipline('nope')).toBeUndefined();
  });

  it('marks exactly the core domains as spotlight, ordered by discipline', () => {
    expect(SPOTLIGHT_DOMAINS.map((d) => d.id)).toEqual(SPOTLIGHT_IDS);
    expect(DOMAINS.filter((d) => !d.spotlight).map((d) => d.id)).toEqual(SPECIALIST_IDS);
  });

  it('groups every domain exactly once under its discipline and drops disciplines with no live domains', () => {
    const groups = domainsByDiscipline();
    expect(groups.map((g) => g.discipline.id)).toEqual(['ai-agents', 'software-security', 'product-design', 'data-analytics', 'finance-quant']);
    expect(groups.find((g) => g.discipline.id === 'ai-agents')!.domains.map((d) => d.id)).toEqual(['machine-learning-deep-learning', 'ai-engineering-llms', 'agentic-systems-evals', 'ontology-knowledge-graphs']);
    expect(groups.flatMap((g) => g.domains.map((d) => d.id)).sort()).toEqual(DOMAINS.map((d) => d.id).sort());
    expect(domainsByDiscipline((d) => !d.spotlight).map((g) => [g.discipline.id, g.domains.length])).toEqual([
      ['ai-agents', 1],
      ['software-security', 1],
      ['product-design', 2],
      ['data-analytics', 6],
      ['finance-quant', 2],
    ]);
  });
});

describe('Hero domains: spotlight vs. all domains', () => {
  const linkTexts = (sel: string) => [...document.querySelectorAll<HTMLAnchorElement>(sel)].map((a) => [a.textContent, a.getAttribute('href')]);

  it('shows spotlight domains up front and reveals specialist domains, grouped by discipline, behind the toggle', async () => {
    await render(<HeroDomains />);
    expect(linkTexts('ul[aria-label="Spotlight domains"] a')).toEqual(SPOTLIGHT_DOMAINS.map((d) => [d.shortName, `/domains/${d.id}`]));
    const toggle = document.querySelector<HTMLButtonElement>('button[aria-controls="hero-domains-more"]')!;
    const more = document.getElementById('hero-domains-more')!;
    expect(toggle.textContent).toBe('All domains');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(more.hidden).toBe(true);

    await act(async () => toggle.click());
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.textContent).toBe('Fewer domains');
    expect(more.hidden).toBe(false);
    const group = more.querySelector<HTMLUListElement>('ul[aria-labelledby="hero-discipline-data-analytics"]')!;
    expect(document.getElementById('hero-discipline-data-analytics')!.textContent).toBe('Data & Analytics');
    expect([...group.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
      '/domains/data-modeling-architecture',
      '/domains/data-governance-contracts-quality',
      '/domains/forecasting-time-series',
      '/domains/customer-segmentation-churn-clv',
      '/domains/ecommerce-retail-marketing-analytics',
      '/domains/data-visualization',
    ]);
    const finGroup = more.querySelector<HTMLUListElement>('ul[aria-labelledby="hero-discipline-finance-quant"]')!;
    expect(document.getElementById('hero-discipline-finance-quant')!.textContent).toBe('Finance & Quant');
    expect([...finGroup.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
      '/domains/financial-analysis-investing',
      '/domains/algorithmic-quant-trading',
    ]);

    await act(async () => toggle.click());
    expect(more.hidden).toBe(true);
  });

  it('server-renders a link to every domain on the home page, specialist ones inside the collapsed group', async () => {
    const html = await (await handle(new Request(`${ORIGIN}/`))).text();
    for (const d of DOMAINS) expect(html, d.id).toContain(`href="/domains/${d.id}"`);
    expect(html).toMatch(/<div id="hero-domains-more" class="hero-domains-more" hidden="">/);
  });
});

describe('FilterBar domain pills grouped by discipline', () => {
  const noop = () => undefined;

  it('renders one labelled group per discipline with live domains, every domain pill exactly once', async () => {
    await render(<FilterBar query="" onQuery={noop} filter="all" onFilter={noop} voice="all" onVoice={noop} savedCount={0} resultCount={0} isMac={false} onOpenPalette={noop} />);
    const groups = [...document.querySelectorAll<HTMLElement>('.pills[role="toolbar"] [role="group"]')];
    expect(groups.map((g) => g.getAttribute('aria-label'))).toEqual(['AI, Agents & ML', 'Software, Systems & Security', 'Product & Design', 'Data & Analytics', 'Finance & Quant']);
    const pills = groups.flatMap((g) => [...g.querySelectorAll<HTMLButtonElement>('button.pill')].map((b) => b.title));
    expect(pills.sort()).toEqual(DOMAINS.map((d) => d.name).sort());
  });

  it('auto-reveals active and keyboard-focused pills nested inside discipline groups in an overflowing strip', async () => {
    const STRIP_X = 16;
    const STRIP_W = 390;
    const STRIP_SW = 3000;
    const PILL_STEP = 110;
    const PILL_W = 100;
    const rect = (left: number, width: number): DOMRect =>
      ({ left, width, right: left + width, top: 0, bottom: 36, height: 36, x: left, y: 0, toJSON: () => ({}) }) as DOMRect;

    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
      return this.classList.contains('pills') ? STRIP_W : 0;
    });
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
      return this.classList.contains('pills') ? STRIP_SW : 0;
    });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      if (this.classList.contains('pills')) return rect(STRIP_X, STRIP_W);
      if (this.classList.contains('pill')) {
        const strip = this.closest<HTMLElement>('.pills');
        if (strip) {
          const idx = [...strip.querySelectorAll('.pill')].indexOf(this);
          if (idx >= 0) return rect(STRIP_X + 10 + idx * PILL_STEP - strip.scrollLeft, PILL_W);
        }
      }
      return rect(0, 0);
    });

    await render(
      <FilterBar query="" onQuery={noop} filter="forecasting-time-series" onFilter={noop} voice="all" onVoice={noop} savedCount={0} resultCount={0} isMac={false} onOpenPalette={noop} />,
    );
    const strip = document.querySelector<HTMLElement>('.pills[role="toolbar"]')!;
    const allPills = [...strip.querySelectorAll<HTMLElement>('.pill')];
    const forecasting = strip.querySelector<HTMLElement>('.pill[aria-pressed="true"]')!;
    expect(forecasting.parentElement).not.toBe(strip);
    const forecastingLeft = 10 + allPills.indexOf(forecasting) * PILL_STEP;
    expect(strip.scrollLeft).toBe(Math.round(forecastingLeft - (STRIP_W - PILL_W) / 2));
    expect(strip.dataset.fade).toBe('both');

    // A first-in-group pill sits two levels deep (.pill-group > .pill-group-head > a.pill).
    await act(async () =>
      root!.render(
        <FilterBar
          query=""
          onQuery={noop}
          filter="data-engineering"
          onFilter={noop}
          voice="all"
          onVoice={noop}
          savedCount={0}
          resultCount={0}
          isMac={false}
          onOpenPalette={noop}
          domainPage="data-engineering"
        />,
      ),
    );
    const domainPills = [...strip.querySelectorAll<HTMLElement>('.pill')];
    const dataEng = strip.querySelector<HTMLElement>('a.pill[aria-current="page"]')!;
    expect(dataEng.parentElement?.classList.contains('pill-group-head')).toBe(true);
    const dataEngLeft = 10 + domainPills.indexOf(dataEng) * PILL_STEP;
    expect(strip.scrollLeft).toBe(Math.round(dataEngLeft - (STRIP_W - PILL_W) / 2));

    // Keyboard focus (:focus-visible) on another nested pill scrolls it clear of the edges.
    const commerce = domainPills.find((p) => p.getAttribute('title') === 'E-commerce, Retail & Marketing Analytics')!;
    const commerceLeft = 10 + domainPills.indexOf(commerce) * PILL_STEP;
    await act(async () => commerce.focus());
    expect(strip.scrollLeft).toBe(Math.min(Math.round(commerceLeft - (STRIP_W - PILL_W) / 2), STRIP_SW - STRIP_W));
  });
});

describe('synthesis modes', () => {
  it('keeps every current domain on its existing rewrite shape', () => {
    const expected: Record<DomainSlug, string> = {
      'data-engineering': 'technical-spec',
      'data-modeling-architecture': 'technical-spec',
      'analytics-engineering': 'technical-spec',
      'data-governance-contracts-quality': 'technical-spec',
      'statistics-experimentation-causal': 'analysis-brief',
      'forecasting-time-series': 'analysis-brief',
      'machine-learning-deep-learning': 'technical-spec',
      'ai-engineering-llms': 'technical-spec',
      'agentic-systems-evals': 'technical-spec',
      'product-behavior-analytics': 'analysis-brief',
      'customer-segmentation-churn-clv': 'analysis-brief',
      'ecommerce-retail-marketing-analytics': 'analysis-brief',
      'product-management': 'product-brief',
      'frontend-ui-engineering': 'technical-spec',
      'backend-apis-architecture': 'technical-spec',
      'systems-design-infra': 'technical-spec',
      'security-appsec': 'technical-spec',
      'ui-ux-design': 'creative-brief',
      'financial-analysis-investing': 'financial-memo',
      'algorithmic-quant-trading': 'financial-memo',
      'ai-image-video-generation': 'creative-brief',
      'ontology-knowledge-graphs': 'technical-spec',
      'motion-visual-design': 'creative-brief',
      'data-visualization': 'analysis-brief',
      'game-dev-graphics': 'technical-spec',
    };
    for (const d of DOMAINS) expect(detectSynthesisMode([d.id, 'data-engineering']), d.id).toBe(expected[d.id]);
    expect(detectSynthesisMode([])).toBe('technical-spec');
  });

  it('labels the finance and creative modes and renders their instructions when requested explicitly', () => {
    expect(SYNTHESIS_MODES).toEqual(['technical-spec', 'analysis-brief', 'product-brief', 'financial-memo', 'creative-brief']);
    expect([SYNTHESIS_LABELS['financial-memo'], SYNTHESIS_LABELS['creative-brief']]).toEqual(['Financial / Risk Memo', 'Design / Creative Brief']);
    const memo = buildSynthesisPrompt('price a revenue-based financing deal and stress the default rate', { mode: 'financial-memo' });
    expect([memo.mode, memo.label]).toEqual(['financial-memo', 'Financial / Risk Memo']);
    expect(memo.text).toContain('### Layer 2 Synthesis Instructions (Financial / Risk Memo)');
    expect(memo.text).toContain('never invent rates, prices, or balances');
    const brief = buildSynthesisPrompt('redesign the onboarding flow for first-time users', { mode: 'creative-brief' });
    expect(brief.text).toContain('### Layer 2 Synthesis Instructions (Design / Creative Brief)');
    expect(brief.text).toContain('**Audience, Job & Outcome:**');
  });

  it('ground-and-rewrite accepts the new modes and lists every mode when rejecting an unknown one', async () => {
    const get = async (args: Record<string, string>) =>
      (
        await (
          await handle(
            new Request(`${ORIGIN}/mcp`, {
              method: 'POST',
              headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
              body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'prompts/get', params: { name: 'ground-and-rewrite', arguments: args } }),
            }),
          )
        ).json()
      );
    const memo = await get({ request: 'build a churn model', mode: 'financial-memo' });
    expect(memo.result.description).toBe('Grounded Financial / Risk Memo rewrite prompt');
    const creative = await get({ request: 'build a churn model', mode: 'creative-brief' });
    expect(creative.result.messages[0].content.text).toContain('**Design / Creative Brief**');
    const bad = await get({ request: 'build a churn model', mode: 'memo' });
    expect(bad.error.message).toContain('auto, technical-spec, analysis-brief, product-brief, financial-memo, creative-brief');
  });
});
