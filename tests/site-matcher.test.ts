import { handle, limiterKey, type WorkerEnv } from '../src/router';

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
const allow = { limit: async () => ({ success: true }) };
const deny = { limit: async () => ({ success: false }) };
const env = (over: Partial<WorkerEnv> = {}): WorkerEnv => ({ ANTHROPIC_API_KEY: 'test-key', MATCH_LIMITER: allow, MATCH_LIMITER_ALL: allow, ...over });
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
    // The copyable prompt goes to a coding agent, so it holds curated text only, never the model's sentence.
    expect(body.reframedPromptScaffold).toContain(REQUEST);
    expect(body.reframedPromptScaffold).toContain('A one-to-many join multiplies parent rows');
    expect(body.reframedPromptScaffold).not.toContain('Each order repeats once per item');

    expect(sent).toHaveLength(2);
    // Offered, so only the cap on picks can have dropped it.
    expect(sent[1].body.messages[0].content).toContain('json-flattening-explode-fanout:');
    expect(sent[0]).toMatchObject({ url: 'https://api.anthropic.com/v1/messages', key: true, body: { model: 'claude-haiku-5-5' } });
    const text = { type: 'string' };
    const object = (properties: Record<string, unknown>) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
    const schemas = [object({ concepts: { type: 'array', items: text } }), object({ picks: { type: 'array', items: object({ slug: text, why: text }) } })];
    for (const [i, schema] of schemas.entries()) {
      const { messages, ...settings } = sent[i].body;
      expect(settings).toEqual({ model: 'claude-haiku-5-5', max_tokens: [300, 400][i], thinking: { type: 'disabled' }, output_config: { effort: 'low', format: { type: 'json_schema', schema } } });
      expect(messages).toEqual([{ role: 'user', content: expect.stringContaining(REQUEST) }]);
    }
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
    const visitor = 'zebra-7731';
    const request = `numbers doubled after a fanout join in ${visitor}`;
    const secret = 'provider-quote-4410';
    const reply = (over: object) => Response.json({ id: 'msg', type: 'message', role: 'assistant', model: 'claude-haiku-5-5', stop_reason: 'end_turn', content: [], usage: { input_tokens: 1, output_tokens: 1 }, ...over });
    const cases: Array<[string, WorkerEnv | undefined, unknown[], string, number]> = [
      ['no environment', undefined, [], 'unavailable', 0],
      ['no key', env({ ANTHROPIC_API_KEY: undefined }), [], 'unavailable', 0],
      ['no visitor limiter', env({ MATCH_LIMITER: undefined }), [], 'unavailable', 0],
      ['no shared limiter', env({ MATCH_LIMITER_ALL: undefined }), [], 'unavailable', 0],
      ['visitor over the limit', env({ MATCH_LIMITER: deny }), [], 'visitor_limit', 0],
      ['everyone over the limit', env({ MATCH_LIMITER_ALL: deny }), [], 'busy', 0],
      ['limiter broken', env({ MATCH_LIMITER: { limit: async () => Promise.reject(new Error(secret)) } }), [], 'failed', 0],
      ['API error', env(), [Response.json({ type: 'error', error: { type: 'overloaded_error', message: secret } }, { status: 529 })], 'failed', 1],
      ['unusable concepts', env(), [{ concepts: secret }], 'failed', 1],
      ['only blank concepts', env(), [{ concepts: ['', ' '] }], 'failed', 1],
      ['cut-off reply', env(), [reply({ stop_reason: 'max_tokens', content: [{ type: 'text', text: '{"concepts": ["join' }] })], 'failed', 1],
      ['reply that is not JSON', env(), [reply({ content: [{ type: 'text', text: secret }] })], 'failed', 1],
      ['second call fails', env(), [{ concepts: ['join fanout'] }, Response.json({ type: 'error', error: { type: 'api_error', message: secret } }, { status: 500 })], 'failed', 2],
      ['only invented terms', env(), [{ concepts: ['join fanout'] }, { picks: [{ slug: 'made-up-term', why: 'No.' }] }], 'failed', 2],
      ['pick without a reason', env(), [{ concepts: ['join fanout'] }, { picks: [{ slug: 'fanout-join', why: '  ' }] }], 'failed', 2],
    ];
    for (const [name, e, answers, fallback, calls] of cases) {
      const sent = stubModel(...answers);
      const { res, body } = await match({ request }, e);
      expect(res.status, name).toBe(200);
      expect(body, name).toMatchObject({ matchedBy: 'keywords', fallback });
      expect(body.recommendedTerms.map((t: { slug: string }) => t.slug), name).toContain('fanout-join');
      expect(sent, name).toHaveLength(calls);
    }
    // Failures are logged by kind; provider messages and replies can quote the visitor.
    expect(errors).toHaveBeenCalledTimes(cases.filter((c) => c[3] === 'failed').length);
    const logged = JSON.stringify(errors.mock.calls);
    for (const text of [secret, visitor]) expect(logged).not.toContain(text);
    for (const cause of ['status=529', 'reply=stop_max_tokens', 'reply=concepts_blank', 'reply=picks_unusable']) expect(logged).toContain(cause);
  });

  it('stops paying when the visitor leaves, and stops waiting for a slow model', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    let started = () => {};
    const aborted: unknown[] = [];
    vi.stubGlobal('fetch', (_: unknown, init?: RequestInit) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => (aborted.push(init.signal!.reason), reject(init.signal!.reason)));
      started();
    }));
    const send = (signal?: AbortSignal) => handle(new Request(`${ORIGIN}/api/match.json`, { method: 'POST', body: JSON.stringify({ request: REQUEST }), signal }), env());

    const visitor = new AbortController();
    const pending = new Promise<void>((resolve) => (started = resolve));
    const left = send(visitor.signal);
    await pending;
    visitor.abort();
    await left;
    expect(aborted).toHaveLength(1);
    expect(errors).not.toHaveBeenCalled();

    const timeout = vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => AbortSignal.abort(new DOMException('slow', 'TimeoutError')));
    const body = await (await send()).json();
    expect(timeout).toHaveBeenCalledWith(8000);
    expect(body).toMatchObject({ matchedBy: 'keywords', fallback: 'failed' });
    expect(errors).toHaveBeenCalledOnce();
  });

  it('limits by visitor address and refuses other sites, bad input and other methods before spending anything', async () => {
    const sent = stubModel();
    const keys: string[] = [];
    const record = (success: boolean) => ({ limit: async ({ key }: { key: string }) => (keys.push(key), { success }) });
    await match({ request: REQUEST }, env({ MATCH_LIMITER: record(false), MATCH_LIMITER_ALL: record(true) }), { 'cf-connecting-ip': '203.0.113.7' });
    // The shared limit was not touched: a blocked visitor must not use up everyone's matches.
    expect(keys).toEqual(['203.0.113.7']);
    // Every address in one IPv6 /64 belongs to the same visitor.
    expect(limiterKey('2001:db8:0:7::1')).toBe(limiterKey('2001:db8:0:7:aaaa:bbbb:cccc:dddd'));
    expect(limiterKey('2001:db8::1')).toBe('2001:db8:0:0::/64');
    expect(limiterKey('2001:db8:0:7::1')).not.toBe(limiterKey('2001:db8:0:8::1'));
    expect((await match({ request: REQUEST }, env(), { origin: 'https://example.com' })).res.status).toBe(403);
    for (const bad of [{}, { request: 'hi' }, { request: 'x'.repeat(2001) }, { request: 7 }]) expect((await match(bad, env())).res.status).toBe(400);
    expect((await match({ request: 'x'.repeat(9000) }, env())).res.status).toBe(413);
    expect((await handle(new Request(`${ORIGIN}/api/match.json`), env())).status).toBe(405);
    expect(sent).toHaveLength(0);
  });
});
