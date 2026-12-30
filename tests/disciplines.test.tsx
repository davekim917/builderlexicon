// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { handle } from '../src/router';
import { DISCIPLINES, DOMAINS, SPOTLIGHT_DOMAINS, domainsByDiscipline, getDiscipline } from '../src/data/domains';
import { TopicIndex } from '../src/app/components/Lexicon';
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

describe('topic index', () => {
  const noop = () => undefined;
  const index = (props: Partial<Parameters<typeof TopicIndex>[0]> = {}) => <TopicIndex filter="all" onFilter={noop} voice="all" savedCount={0} {...props} />;
  const topics = () => [...document.querySelectorAll<HTMLAnchorElement>('a.topic-link')];

  it('server-renders a link to every domain on the home page', async () => {
    const html = await (await handle(new Request(`${ORIGIN}/`))).text();
    for (const d of DOMAINS) expect(html, d.id).toContain(`href="/domains/${d.id}"`);
  });

  it('lists every domain exactly once under its labelled discipline', async () => {
    await render(index());
    const sections = [...document.querySelectorAll<HTMLElement>('.topic-section')];
    expect(sections.map((g) => document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent)).toEqual(['AI, Agents & ML', 'Software, Systems & Security', 'Product & Design', 'Data & Analytics', 'Finance & Quant']);
    const links = sections.flatMap((g) => [...g.querySelectorAll('a')].map((a) => a.title));
    expect(links.sort()).toEqual(DOMAINS.map((d) => d.name).sort());
  });

  it('filters in place on a plain click, and leaves modified clicks and domain pages to the browser', async () => {
    const onFilter = vi.fn();
    const press = async (init: MouseEventInit = {}) => {
      const e = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
      await act(async () => {
        topics().find((a) => a.title === 'Forecasting & Time Series')!.dispatchEvent(e);
      });
      return e.defaultPrevented;
    };
    await render(index({ onFilter }));
    expect(await press()).toBe(true);
    expect(onFilter.mock.calls).toEqual([['forecasting-time-series']]);
    expect(await press({ metaKey: true })).toBe(false);
    await act(async () => root!.render(index({ onFilter, domainPage: 'data-engineering' })));
    expect(await press()).toBe(false);
    expect(onFilter).toHaveBeenCalledTimes(1);
    expect(topics().filter((a) => a.getAttribute('aria-current') === 'page').map((a) => a.title)).toEqual(['Data Engineering']);
  });

  it('scrolls a rail taller than the screen to the current topic, and leaves a visible one alone', async () => {
    const RAIL_H = 400;
    const ROW = 30;
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(RAIL_H);
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(900);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(ROW);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const i = topics().indexOf(this as HTMLAnchorElement);
      return { top: i < 0 ? 0 : i * ROW - document.querySelector('.topic-index')!.scrollTop } as DOMRect;
    });
    await render(index());
    const rail = document.querySelector<HTMLElement>('.topic-index')!;
    expect(rail.scrollTop).toBe(0);
    await act(async () => root!.render(index({ filter: 'algorithmic-quant-trading' })));
    expect(rail.scrollTop).toBe(25 * ROW - RAIL_H / 2); // last of "All terms" plus 25 domains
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
