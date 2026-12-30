// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { handle } from '../src/router';
import { App } from '../src/app/App';
import { Hero } from '../src/app/components/Hero';
import { TermDetail } from '../src/app/components/TermDetail';
import { toTermRecord } from '../src/lib/lexicon';
import { TERMS } from '../src/data/terms';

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

async function waitFor(predicate: () => boolean, maxTicks = 20) {
  for (let i = 0; i < maxTicks; i++) {
    if (predicate()) return;
    await act(async () => {
      await Promise.resolve();
    });
  }
  throw new Error('Timed out waiting for condition');
}

afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  host?.remove();
  root = null;
  host = null;
  document.body.innerHTML = '';
  window.history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('/api/ground.json deterministic grounding API', () => {
  it('grounds POST, GET, and HEAD requests with no-store caching and CORS, and validates inputs', async () => {
    const postRes = await handle(
      new Request(`${ORIGIN}/api/ground.json`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ request: 'Prevent double charges on checkout POST retries', maxTerms: 4 }),
      }),
    );
    expect(postRes.status).toBe(200);
    expect(postRes.headers.get('cache-control')).toBe('no-store');
    expect(postRes.headers.get('access-control-allow-origin')).toBe('*');
    const postData = await postRes.json();
    expect(postData.synthesisMode).toBe('technical-spec');
    expect(postData.synthesisLabel).toBe('Technical Spec');
    expect(postData.recommendedTerms.map((t: { slug: string }) => t.slug)).toContain('api-idempotency-keys');
    expect(postData.recommendedTerms.length).toBeLessThanOrEqual(4);

    const getRes = await handle(new Request(`${ORIGIN}/api/ground.json?q=${encodeURIComponent('Build a churn dashboard and forecast revenue')}`));
    expect(getRes.status).toBe(200);
    expect(getRes.headers.get('cache-control')).toBe('no-store');
    const getData = await getRes.json();
    expect(getData.synthesisMode).toBe('analysis-brief');
    expect(getData.recommendedTerms.length).toBeGreaterThan(0);

    const conceptsPost = await handle(
      new Request(`${ORIGIN}/api/ground.json`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          request: 'Quiet Sundays look like zero stock because branches only send readings when inventory changes.',
          concepts: ['semi-additive inventory balance', 'date spine gap filling'],
          maxTerms: 4,
        }),
      }),
    );
    expect(conceptsPost.status).toBe(200);
    const conceptsPostData = await conceptsPost.json();
    expect(conceptsPostData.recommendedTerms.map((t: { slug: string }) => t.slug)).toEqual(['date-spine-gap-filling', 'semi-additive-facts']);

    const conceptsGet = await handle(
      new Request(
        `${ORIGIN}/api/ground.json?q=${encodeURIComponent('Customers find another workspace document in bulk downloads')}&concepts=${encodeURIComponent('object-level authorization IDOR')}&includeCompanions=false`,
      ),
    );
    expect(conceptsGet.status).toBe(200);
    expect((await conceptsGet.json()).recommendedTerms.map((t: { slug: string }) => t.slug)).toEqual(['idor-bola-object-level-authz']);

    const badConceptsPost = await handle(
      new Request(`${ORIGIN}/api/ground.json`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ request: 'build a churn dashboard', concepts: ['x'] }),
      }),
    );
    expect(badConceptsPost.status).toBe(400);

    const badIncludeCompanions = await handle(
      new Request(`${ORIGIN}/api/ground.json?q=${encodeURIComponent('build a churn dashboard')}&includeCompanions=maybe`),
    );
    expect(badIncludeCompanions.status).toBe(400);

    const headRes = await handle(new Request(`${ORIGIN}/api/ground.json?q=${encodeURIComponent('Build a churn dashboard')}`, { method: 'HEAD' }));
    expect(headRes.status).toBe(200);
    expect(headRes.headers.get('cache-control')).toBe('no-store');
    expect(await headRes.text()).toBe('');

    // Alias host OPTIONS preflight returns 204 (not redirect) with no-store; alias GET/POST redirects carry no-store.
    const aliasOptions = await handle(new Request('https://www.builderlexicon.com/api/ground.json', { method: 'OPTIONS' }));
    expect(aliasOptions.status).toBe(204);
    expect(aliasOptions.headers.get('cache-control')).toBe('no-store');
    expect(aliasOptions.headers.get('access-control-allow-origin')).toBe('*');

    const canonicalOptions = await handle(new Request(`${ORIGIN}/api/ground.json`, { method: 'OPTIONS' }));
    expect(canonicalOptions.status).toBe(204);
    expect(canonicalOptions.headers.get('cache-control')).toBe('no-store');

    const aliasGet = await handle(new Request('https://www.builderlexicon.com/api/ground.json?q=secret+prompt'));
    expect(aliasGet.status).toBe(301);
    expect(aliasGet.headers.get('cache-control')).toBe('no-store');

    const aliasPost = await handle(
      new Request('https://www.builderlexicon.com/api/ground.json', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ request: 'Prevent double charges on checkout POST retries' }),
      }),
    );
    expect(aliasPost.status).toBe(308);
    expect(aliasPost.headers.get('cache-control')).toBe('no-store');
    expect(aliasPost.headers.get('access-control-allow-origin')).toBe('*');
    expect(aliasPost.headers.get('location')).toBe('https://builderlexicon.com/api/ground.json');

    // Validation & boundary checks
    const badShort = await handle(new Request(`${ORIGIN}/api/ground.json`, { method: 'POST', body: JSON.stringify({ request: 'hi' }) }));
    expect(badShort.status).toBe(400);
    expect(badShort.headers.get('cache-control')).toBe('no-store');

    const badJson = await handle(new Request(`${ORIGIN}/api/ground.json`, { method: 'POST', body: '{not json' }));
    expect(badJson.status).toBe(400);

    const badMax = await handle(new Request(`${ORIGIN}/api/ground.json`, { method: 'POST', body: JSON.stringify({ request: 'build a churn dashboard', maxTerms: 99 }) }));
    expect(badMax.status).toBe(400);

    const tooLarge = await handle(new Request(`${ORIGIN}/api/ground.json`, { method: 'POST', body: JSON.stringify({ request: 'a'.repeat(9000) }) }));
    expect(tooLarge.status).toBe(413);

    // Multi-byte UTF-8 body under 8192 UTF-16 code units but > 8192 UTF-8 bytes without Content-Length must still return 413.
    const utf8Payload = JSON.stringify({ request: 'hello', pad: 'é'.repeat(4200) });
    expect(utf8Payload.length).toBeLessThan(8192);
    expect(new TextEncoder().encode(utf8Payload).byteLength).toBeGreaterThan(8192);
    const utf8Stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(utf8Payload));
        controller.close();
      },
    });
    const tooLargeUtf8 = await handle(
      new Request(`${ORIGIN}/api/ground.json`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: utf8Stream, duplex: 'half' } as RequestInit),
    );
    expect(tooLargeUtf8.status).toBe(413);

    const badMethod = await handle(new Request(`${ORIGIN}/api/ground.json`, { method: 'DELETE' }));
    expect(badMethod.status).toBe(405);
    expect(badMethod.headers.get('allow')).toContain('HEAD');
  });
});

describe('<Hero> 5-second Try Grounding workbench, keyboard tabs & <TermDetail> origin note', () => {
  it('defaults to Try Grounding, runs /api/ground.json on example click, opens demo on chip click, and respects modifier-click', async () => {
    vi.stubGlobal('fetch', (input: string | URL, init?: RequestInit) => {
      const url = typeof input === 'string' && input.startsWith('/') ? `${ORIGIN}${input}` : String(input);
      return handle(new Request(url, init));
    });
    const onOpenTerm = vi.fn();
    await render(<Hero origin={ORIGIN} hearts={[]} onOpenTerm={onOpenTerm} />);

    expect(document.querySelector('#tab-ground')?.getAttribute('aria-selected')).toBe('true');
    // All 3 panels exist in the DOM for valid aria-controls references.
    expect(document.querySelector('#panel-ground')).not.toBeNull();
    expect(document.querySelector('#panel-prompt')?.hasAttribute('hidden')).toBe(true);
    expect(document.querySelector('#panel-mcp')?.hasAttribute('hidden')).toBe(true);

    const exampleBtn = Array.from(document.querySelectorAll<HTMLButtonElement>('.ground-ex')).find((b) => b.textContent === 'Checkout retries')!;
    await act(async () => {
      exampleBtn.click();
    });
    await waitFor(() => document.querySelector('.ground-mode')?.textContent === 'Technical Spec');

    const chips = Array.from(document.querySelectorAll<HTMLAnchorElement>('.ground-terms .chip'));
    expect(chips.length).toBeGreaterThan(0);
    expect(document.querySelector('.ground-anti')?.textContent).toContain('Avoid (');

    await act(async () => {
      chips[0].click();
    });
    expect(onOpenTerm).toHaveBeenCalledTimes(1);

    // Modifier-click preserves native link navigation and does not call onOpenTerm.
    await act(async () => {
      chips[0].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true }));
    });
    expect(onOpenTerm).toHaveBeenCalledTimes(1);

    // Enter while IME composition is active must not submit.
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const textarea = document.querySelector<HTMLTextAreaElement>('#hero-ground-input')!;
    await act(async () => {
      textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, isComposing: true }));
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('offers the MCP tab when nothing matches a plain-English problem', async () => {
    vi.stubGlobal('fetch', (input: string | URL, init?: RequestInit) => handle(new Request(`${ORIGIN}${input}`, init)));
    await render(<Hero origin={ORIGIN} hearts={[]} />);
    const textarea = document.querySelector<HTMLTextAreaElement>('#hero-ground-input')!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(textarea, 'bake a sourdough loaf');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    });
    await waitFor(() => document.querySelector('.ground-empty') !== null);
    await act(async () => {
      document.querySelector<HTMLButtonElement>('.ground-empty button')!.click();
    });
    expect(document.querySelector('#panel-mcp')?.hasAttribute('hidden')).toBe(false);
  });

  it('shows the reason under each AI pick, and says how the answer was found even when it is empty', async () => {
    const base = { request: 'x', detectedDomains: [], reframedPromptScaffold: 'p', synthesisMode: 'technical-spec', synthesisLabel: 'Technical Spec' };
    const answers = [
      { ...base, matchedBy: 'model', recommendedTerms: [{ slug: 'fanout-join', term: 'Fanout Join', domain: 'analytics-engineering', antiPatternsToAvoid: [], url: '', why: 'Orders repeat once per item.' }] },
      { ...base, matchedBy: 'keywords', fallback: 'visitor_limit', recommendedTerms: [] },
    ];
    const sent: Array<[string, unknown]> = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => (sent.push([url, JSON.parse(init.body as string)]), Response.json(answers.shift())));
    await render(<Hero origin={ORIGIN} hearts={[]} />);
    const example = document.querySelector<HTMLButtonElement>('.ground-ex')!;
    await act(async () => example.click());
    await waitFor(() => document.querySelector('.ground-picks') !== null);
    expect(document.querySelector('.ground-picks')?.textContent).toContain('Orders repeat once per item.');
    expect(document.querySelector('.ground-result')?.textContent).toContain('An AI model picked these');
    await act(async () => example.click());
    await waitFor(() => document.querySelector('.ground-empty') !== null);
    expect(document.querySelector('.ground-empty')?.textContent).toContain('reached its AI matching limit');
    expect(sent[0]).toEqual(['/api/match.json', { request: 'Prevent double charges on checkout POST retries and handle Kafka dual-writes safely', sentTo: /"MATCH_MODEL": "([^/"]+)\//.exec(readFileSync('wrangler.jsonc', 'utf8'))![1] }]);
    const box = document.querySelector('#hero-ground-input')!;
    // The notice, what the page sends and the configured model have to name the same company.
    const company = { openai: 'OpenAI', '@cf': 'Cloudflare' }[/"MATCH_MODEL": "([^/"]+)\//.exec(readFileSync('wrangler.jsonc', 'utf8'))![1]];
    expect(document.getElementById(box.getAttribute('aria-describedby')!)?.textContent).toContain(`We may send your text to ${company}`);
  });

  it('shows the agent setup beside the box, and its button opens the connect tab', async () => {
    await render(<Hero origin={ORIGIN} hearts={[]} />);
    const agent = document.querySelector('.hero-agent')!;
    expect(agent.querySelector('code')?.textContent).toBe(`claude mcp add --transport http builderlexicon ${ORIGIN}/mcp`);
    const setup = [...agent.querySelectorAll('button')].find((b) => b.textContent === 'Set up Codex, Cursor and others')!;
    await act(async () => setup.click());
    expect(document.activeElement?.id).toBe('tab-mcp');
    expect(document.querySelector('#tab-mcp')?.getAttribute('aria-selected')).toBe('true');
    expect(document.querySelector('#panel-mcp')?.hasAttribute('hidden')).toBe(false);
  });

  it('ignores out-of-order responses so the latest submission always owns the rendered result', async () => {
    const resolvers: Array<(res: Response) => void> = [];
    vi.stubGlobal(
      'fetch',
      () =>
        new Promise<Response>((resolve) => {
          resolvers.push(resolve);
        }),
    );

    await render(<Hero origin={ORIGIN} hearts={[]} />);
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.ground-ex'));
    await act(async () => {
      buttons[0].click(); // Checkout retries -> Technical Spec
      buttons[1].click(); // Churn & forecast -> Analysis / Decision Brief
    });
    expect(resolvers).toHaveLength(2);

    const secondRes = await handle(
      new Request(`${ORIGIN}/api/ground.json`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ request: 'Build a churn dashboard and forecast revenue for next quarter' }),
      }),
    );
    const firstRes = await handle(
      new Request(`${ORIGIN}/api/ground.json`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ request: 'Prevent double charges on checkout POST retries' }),
      }),
    );

    // Resolve second (newer) first, then first (stale) later.
    await act(async () => {
      resolvers[1](secondRes);
      await Promise.resolve();
    });
    await waitFor(() => document.querySelector('.ground-mode')?.textContent === 'Analysis / Decision Brief');

    await act(async () => {
      resolvers[0](firstRes);
      await Promise.resolve();
    });
    expect(document.querySelector('.ground-mode')?.textContent).toBe('Analysis / Decision Brief');

    // Starting a new submission clears the previous result immediately while pending.
    await act(async () => {
      buttons[2].click();
    });
    expect(document.querySelector('.ground-result')).toBeNull();
  });

  it('supports roving tabindex and Arrow/Home/End keyboard navigation across all 3 hero tabs', async () => {
    await render(<Hero origin={ORIGIN} hearts={[]} />);
    const tGround = document.querySelector<HTMLButtonElement>('#tab-ground')!;
    const tPrompt = document.querySelector<HTMLButtonElement>('#tab-prompt')!;
    const tMcp = document.querySelector<HTMLButtonElement>('#tab-mcp')!;

    expect([tGround.tabIndex, tPrompt.tabIndex, tMcp.tabIndex]).toEqual([0, -1, -1]);
    await act(async () => {
      tGround.focus();
      tGround.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    });
    expect(document.activeElement).toBe(tPrompt);
    expect([tGround.tabIndex, tPrompt.tabIndex, tMcp.tabIndex]).toEqual([-1, 0, -1]);

    await act(async () => {
      tPrompt.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    });
    expect(document.activeElement).toBe(tMcp);
    expect(document.querySelector('#panel-mcp')?.hasAttribute('hidden')).toBe(false);

    await act(async () => {
      tMcp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    });
    expect(document.activeElement).toBe(tGround);
  });

  it('dismisses the legacy ?voice= Source chip directly and clears the URL query param', async () => {
    window.history.replaceState(null, '', '/?voice=chad-sanderson');
    await render(<App route={{ kind: 'home', voice: 'chad-sanderson' }} origin={ORIGIN} />);
    const chip = document.querySelector<HTMLButtonElement>('.active-source-chip')!;
    expect(chip).not.toBeNull();
    await act(async () => {
      chip.click();
    });
    expect(document.querySelector('.active-source-chip')).toBeNull();
    expect(window.location.search).toBe('');
  });

  it('says where a term comes from without naming a practitioner tag', async () => {
    const sample = TERMS.find((t) => t.slug === 'null-propagation-three-valued')!;
    await render(<TermDetail term={toTermRecord(sample)} origin={ORIGIN} hearted={false} onToggleHeart={() => undefined} variant="page" headingId="td-lin" />);
    expect(document.querySelector('.lineage-section')?.textContent).toMatch(/^Where it comes fromRelational theory gave SQL a third truth value/);
    expect(document.body.textContent).not.toContain('Tristan Handy');
  });
});
