import { handle, type WorkerEnv } from '../src/router';

const ORIGIN = 'https://builderlexicon.com';
const REQUEST = 'the revenue report doubled after we joined orders to their items';

/** Fakes the Messages API at the network edge: one canned JSON answer per call, and a record of what was sent. */
function stubModel(...answers: Array<unknown | Response>) {
  const sent: Array<{ url: string; key: boolean; body: Record<string, any> }> = [];
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const req = new Request(input as RequestInfo, init);
    sent.push({ url: req.url, key: [...req.headers.values()].some((v) => v.includes('test-key')), body: await req.json() });
    const next = answers.shift();
    if (next instanceof Response) return next;
    return Response.json({ id: 'msg', type: 'message', role: 'assistant', model: 'claude-haiku-5-5', stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(next) }], usage: { input_tokens: 1, output_tokens: 1 } });
  });
  return sent;
}
const env = (over: Partial<WorkerEnv> = {}): WorkerEnv => ({ ANTHROPIC_API_KEY: 'test-key', MATCH_LIMITER: { limit: async () => ({ success: true }) }, ...over });
const match = async (body: unknown, e?: WorkerEnv, headers: Record<string, string> = {}) => {
  const res = await handle(new Request(`${ORIGIN}/api/match.json`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) }), e);
  return { res, body: await res.json() };
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('/api/match.json', () => {
  it('names concepts, looks them up in the index, and returns only picks the index offered', async () => {
    const sent = stubModel(
      { concepts: ['join fanout'] },
      {
        picks: [
          { slug: 'made-up-term', why: 'Not in the list.' },
          { slug: 'fanout-join', why: 'Each order repeats once per item, so its total is counted several times.' },
          { slug: 'fanout-join', why: 'Again.' },
          { slug: 'chasm-trap', why: 'Two item tables would multiply each other.' },
          { slug: 'json-flattening-explode-fanout', why: 'One too many.' },
        ],
      },
    );
    const { res, body } = await match({ request: REQUEST }, env(), { origin: ORIGIN });
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('access-control-allow-origin')).toBeNull();
    expect(body.matchedBy).toBe('model');
    expect(body.recommendedTerms.map((t: { slug: string }) => t.slug)).toEqual(['fanout-join', 'chasm-trap']);
    expect(body.recommendedTerms[0].why).toBe('Each order repeats once per item, so its total is counted several times.');
    expect(body.reframedPromptScaffold).toContain(REQUEST);
    expect(body.reframedPromptScaffold).toContain('Each order repeats once per item');

    expect(sent).toHaveLength(2);
    expect(sent[0]).toMatchObject({ url: 'https://api.anthropic.com/v1/messages', key: true, body: { model: 'claude-haiku-5-5' } });
    expect(sent[0].body.messages[0].content).toContain(REQUEST);
    // The second call chooses from index results, never from the whole lexicon.
    expect(sent[1].body.messages[0].content).toContain('fanout-join: A one-to-many join multiplies parent rows');
    expect(sent[1].body.messages[0].content.length).toBeLessThan(4000);
  });

  it('says so when no term fits, without a second model call when no concept was named', async () => {
    const sent = stubModel({ concepts: [] });
    const { body } = await match({ request: 'write a toast for my brother' }, env());
    expect(body).toMatchObject({ matchedBy: 'model', recommendedTerms: [] });
    expect(sent).toHaveLength(1);
  });

  it('answers from keywords, and says why, whenever the model is off, limited or failing', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const request = 'numbers doubled after a fanout join';
    const cases: Array<[string, WorkerEnv | undefined, unknown[], string, number]> = [
      ['no key', env({ ANTHROPIC_API_KEY: undefined }), [], 'not_configured', 0],
      ['no limiter binding', env({ MATCH_LIMITER: undefined }), [], 'rate_limited', 0],
      ['over the limit', env({ MATCH_LIMITER: { limit: async () => ({ success: false }) } }), [], 'rate_limited', 0],
      ['API error', env(), [Response.json({ type: 'error', error: { type: 'overloaded_error', message: 'busy' } }, { status: 529 })], 'model_failed', 1],
      ['unusable answer', env(), [{ concepts: 'join fanout' }], 'model_failed', 1],
    ];
    for (const [name, e, answers, fallback, calls] of cases) {
      const sent = stubModel(...answers);
      const { res, body } = await match({ request }, e);
      expect(res.status, name).toBe(200);
      expect(body, name).toMatchObject({ matchedBy: 'keywords', fallback });
      expect(body.recommendedTerms.map((t: { slug: string }) => t.slug), name).toContain('fanout-join');
      expect(sent, name).toHaveLength(calls);
    }
    expect(errors).toHaveBeenCalledTimes(2);
  });

  it('limits by visitor address and refuses other sites, bad input and other methods before spending anything', async () => {
    const sent = stubModel();
    const keys: string[] = [];
    await match({ request: REQUEST }, env({ MATCH_LIMITER: { limit: async ({ key }) => (keys.push(key), { success: false }) } }), { 'cf-connecting-ip': '203.0.113.7' });
    expect(keys).toEqual(['203.0.113.7']);
    expect((await match({ request: REQUEST }, env(), { origin: 'https://example.com' })).res.status).toBe(403);
    for (const bad of [{}, { request: 'hi' }, { request: 'x'.repeat(2001) }, { request: 7 }]) expect((await match(bad, env())).res.status).toBe(400);
    expect((await match({ request: 'x'.repeat(9000) }, env())).res.status).toBe(413);
    expect((await handle(new Request(`${ORIGIN}/api/match.json`), env())).status).toBe(405);
    expect(sent).toHaveLength(0);
  });
});
