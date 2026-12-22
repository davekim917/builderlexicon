import { handle, limiterKey, type WorkerEnv } from '../src/router';

const ORIGIN = 'https://builderlexicon.com';
const REQUEST = 'the revenue report doubled after we joined orders to their items';

const MODEL = '@cf/test/some-model';
const PROVIDER_MODEL = 'openai/some-model';

/** Fakes the AI binding: one canned JSON answer (or failure, or raw reply) per call, and a record of what was sent. */
function fakeModel(...answers: unknown[]) {
  const sent: Array<{ model: string; input: Record<string, any>; gateway: unknown }> = [];
  const AI = {
    run: async (model: string, input: Record<string, unknown>, options?: { gateway?: unknown }) => {
      sent.push({ model, input, gateway: options?.gateway });
      const next = answers.shift();
      if (next instanceof Error) throw next;
      return next instanceof Raw ? next.reply : completion(JSON.stringify(next));
    },
  };
  return { AI, sent };
}
class Raw {
  constructor(readonly reply: unknown) {}
}
const completion = (content: string | null, finish_reason = 'stop') => ({ choices: [{ finish_reason, message: { role: 'assistant', content } }] });
/** Cloudflare errors as the binding throws them: the number first, then text that can quote the request. */
const aiError = (message: string) => Object.assign(new Error(message), { name: 'InferenceUpstreamError' });
const text = { type: 'string' };
const object = (properties: Record<string, unknown>) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const SCHEMAS = [object({ concepts: { type: 'array', items: text } }), object({ picks: { type: 'array', items: object({ slug: text, why: text }) } })];
const allow = { limit: async () => ({ success: true }) };
const deny = { limit: async () => ({ success: false }) };
const env = (over: Partial<WorkerEnv> = {}): WorkerEnv => ({ MATCH_MODEL: MODEL, MATCH_GATEWAY: 'gw', MATCH_LIMITER: allow, MATCH_LIMITER_ALL: allow, ...over });
/** What the page sends: the visitor's text, and who the notice said may get it. */
const sentTo = (e?: WorkerEnv) => e?.MATCH_MODEL?.split('/')[0];
const match = async (body: object, e?: WorkerEnv, headers: Record<string, string> = {}) => {
  const res = await handle(new Request(`${ORIGIN}/api/match.json`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify({ sentTo: sentTo(e), ...body }) }), e);
  return { res, body: await res.json() };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('/api/match.json', () => {
  it('names concepts, looks them up in the index, and returns only picks the index offered', async () => {
    const { AI, sent } = fakeModel(
      { concepts: ['join fanout'] },
      {
        picks: [
          { slug: 'made-up-term', why: 'Not in the lexicon.' },
          { slug: 'api-idempotency-keys', why: 'In the lexicon, but not offered.' },
          { slug: 'fanout-join', why: 'Each order repeats once per item, so its total is counted several times.' },
          { slug: 'fanout-join', why: 'Again.' },
          { slug: 'chasm-trap', why: 'Two item tables would multiply each other.' },
          { slug: 'json-flattening-explode-fanout', why: 'One too many.' },
        ],
      },
    );
    const { res, body } = await match({ request: REQUEST }, env({ AI }), { origin: ORIGIN });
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
    expect(sent[1].input.messages[0].content).not.toContain('api-idempotency-keys:');
    // Offered, so only the cap on picks can have dropped it.
    expect(sent[1].input.messages[0].content).toContain('json-flattening-explode-fanout:');
    for (const [i, schema] of SCHEMAS.entries()) {
      const { messages, ...settings } = sent[i].input;
      expect(sent[i]).toMatchObject({ model: MODEL, gateway: undefined });
      expect(settings).toEqual({ max_completion_tokens: [600, 800][i], temperature: 0, reasoning_effort: 'low', chat_template_kwargs: { enable_thinking: false }, response_format: { type: 'json_schema', json_schema: { name: 'reply', strict: true, schema } } });
      expect(messages).toEqual([{ role: 'user', content: expect.stringContaining(REQUEST) }]);
    }
    // The second call chooses from index results, never from the whole lexicon.
    expect(sent[1].input.messages[0].content).toContain('fanout-join: A one-to-many join multiplies parent rows');
    expect(sent[1].input.messages[0].content.length).toBeLessThan(4000);
  });

  it("sends an OpenAI model through the gateway that holds the key and the caps, and turns off its logs and cache and OpenAI's stored completions", async () => {
    const { AI, sent } = fakeModel({ concepts: ['join fanout'] }, { picks: [] });
    const { body } = await match({ request: REQUEST }, env({ AI, MATCH_MODEL: PROVIDER_MODEL }));
    expect(body.matchedBy).toBe('model');
    expect(sent).toHaveLength(2);
    for (const [i, { model, input, gateway }] of sent.entries()) {
      expect({ model, gateway }).toEqual({ model: PROVIDER_MODEL, gateway: { id: 'gw', collectLog: false, skipCache: true, requestTimeoutMs: 20_000 } });
      const { messages, ...settings } = input;
      expect(messages).toEqual([{ role: 'user', content: expect.stringContaining(REQUEST) }]);
      // OpenAI rejects fields it does not know, so nothing meant for hosted models may be sent.
      expect(settings).toEqual({ max_completion_tokens: [600, 800][i], reasoning_effort: 'none', store: false, response_format: { type: 'json_schema', json_schema: { name: 'reply', strict: true, schema: SCHEMAS[i] } } });
    }
  });

  it.each(['the visitor leaves', 'the wait is over'])('lets a started OpenAI call finish when %s, so the caps count it, and starts no second one', async (why) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let finish = (_reply: unknown) => {};
    const signals: unknown[] = [];
    const AI = { run: (_model: string, _input: unknown, options?: { signal?: AbortSignal }) => (signals.push(options?.signal), new Promise((resolve) => (finish = resolve))) };
    const kept: Array<Promise<unknown>> = [];
    const [visitor, clock] = [new AbortController(), new AbortController()];
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(clock.signal);
    const e = env({ AI, MATCH_MODEL: PROVIDER_MODEL });
    const pending = handle(new Request(`${ORIGIN}/api/match.json`, { method: 'POST', body: JSON.stringify({ request: REQUEST, sentTo: sentTo(e) }), signal: visitor.signal }), e, { waitUntil: (work) => kept.push(work) });
    await vi.waitFor(() => expect(signals).toHaveLength(1));
    if (why === 'the visitor leaves') visitor.abort();
    else clock.abort(new DOMException('slow', 'TimeoutError'));
    expect((await (await pending).json()).matchedBy).toBe('keywords');
    expect(signals).toEqual([undefined]);
    expect(kept).toHaveLength(1);
    expect(await Promise.race([kept[0], 'still running'])).toBe('still running');
    finish(completion(JSON.stringify({ concepts: ['join fanout'] })));
    await kept[0];
    expect(signals).toHaveLength(1);
  });

  it('keeps the text here when the page named another company, or none', async () => {
    const { AI, sent } = fakeModel();
    for (const named of ['@cf', undefined]) expect((await match({ request: REQUEST, sentTo: named }, env({ AI, MATCH_MODEL: PROVIDER_MODEL }))).body).toMatchObject({ matchedBy: 'keywords', fallback: 'unavailable' });
    expect(sent).toHaveLength(0);
  });

  it('says so when no term fits, without a second model call when no concept was named', async () => {
    const { AI, sent } = fakeModel({ concepts: [] });
    const { body } = await match({ request: 'write a toast for my brother' }, env({ AI }));
    expect(body).toMatchObject({ matchedBy: 'model', recommendedTerms: [] });
    expect(sent).toHaveLength(1);
  });

  it('answers from keywords, and says why, whenever the model is off, limited or failing', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const visitor = 'zebra-7731';
    const request = `numbers doubled after a fanout join in ${visitor}`;
    const secret = 'provider-quote-4410';
    const cases: Array<[string, Partial<WorkerEnv>, unknown[], string, number]> = [
      ['no AI binding', { AI: undefined }, [], 'unavailable', 0],
      ['no model named', { MATCH_MODEL: undefined }, [], 'unavailable', 0],
      ['a provider model without its gateway', { MATCH_MODEL: PROVIDER_MODEL, MATCH_GATEWAY: undefined }, [], 'unavailable', 0],
      ['no visitor limiter', { MATCH_LIMITER: undefined }, [], 'unavailable', 0],
      ['no shared limiter', { MATCH_LIMITER_ALL: undefined }, [], 'unavailable', 0],
      ['visitor over the limit', { MATCH_LIMITER: deny }, [], 'visitor_limit', 0],
      ['everyone over the limit', { MATCH_LIMITER_ALL: deny }, [], 'busy', 0],
      ['limiter broken', { MATCH_LIMITER: { limit: async () => Promise.reject(new Error(secret)) } }, [], 'failed', 0],
      ['allowance used up', {}, [aiError(`3036: You have used up your daily free allocation of 10,000 neurons. ${secret}`)], 'busy', 1],
      ['spending cap reached', { MATCH_MODEL: PROVIDER_MODEL }, [aiError(`2050: Spending limit exceeded ${secret}`)], 'busy', 1],
      ['another error that quotes a cap', { MATCH_MODEL: PROVIDER_MODEL }, [aiError(`7003: Invalid input "2050: Spending limit exceeded" ${secret}`)], 'failed', 1],
      ['model over capacity', {}, [aiError(`3040: Capacity temporarily exceeded, please try again. ${secret}`)], 'failed', 1],
      ['unusable concepts', {}, [{ concepts: secret }], 'failed', 1],
      ['only blank concepts', {}, [{ concepts: ['', ' '] }], 'failed', 1],
      ['cut-off reply', {}, [new Raw(completion('{"concepts": ["join', 'length'))], 'failed', 1],
      ['reply that is not JSON', {}, [new Raw(completion(secret))], 'failed', 1],
      ['reply with no text', {}, [new Raw(completion(null))], 'failed', 1],
      ['reply in another shape', {}, [new Raw({ response: secret })], 'failed', 1],
      ['second call fails', {}, [{ concepts: ['join fanout'] }, aiError(`3043: Internal server error ${secret}`)], 'failed', 2],
      ['only invented terms', {}, [{ concepts: ['join fanout'] }, { picks: [{ slug: 'made-up-term', why: 'No.' }] }], 'failed', 2],
      ['pick without a reason', {}, [{ concepts: ['join fanout'] }, { picks: [{ slug: 'fanout-join', why: '  ' }] }], 'failed', 2],
    ];
    const check = async (name: string, e: WorkerEnv | undefined, fallback: string) => {
      const { res, body } = await match({ request }, e);
      expect(res.status, name).toBe(200);
      expect(body, name).toMatchObject({ matchedBy: 'keywords', fallback });
      expect(body.recommendedTerms.map((t: { slug: string }) => t.slug), name).toContain('fanout-join');
    };
    await check('no environment', undefined, 'unavailable');
    for (const [name, over, answers, fallback, calls] of cases) {
      const { AI, sent } = fakeModel(...answers);
      await check(name, env({ AI, ...over }), fallback);
      expect(sent, name).toHaveLength(calls);
    }
    // Failures are logged by kind; provider messages and replies can quote the visitor.
    expect(errors).toHaveBeenCalledTimes(cases.filter((c) => c[3] === 'failed' || c[4] > 0).length);
    const logged = JSON.stringify(errors.mock.calls);
    for (const text of [secret, visitor]) expect(logged).not.toContain(text);
    for (const cause of ['code=3036', 'code=2050', 'code=7003', 'code=3040', 'reply=stop_length', 'reply=no_choices', 'reply=no_text', 'reply=concepts_blank', 'reply=picks_unusable']) expect(logged).toContain(cause);
  });

  it('stops the model when the visitor leaves, and stops waiting for a slow model', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    let started = () => {};
    const aborted: unknown[] = [];
    const AI = {
      run: (_model: string, _input: unknown, options?: { signal?: AbortSignal }) => new Promise((_resolve, reject) => {
        const stop = () => (aborted.push(options!.signal!.reason), reject(options!.signal!.reason));
        if (options?.signal?.aborted) return stop();
        options?.signal?.addEventListener('abort', stop);
        started();
      }),
    };
    const send = (signal?: AbortSignal) => handle(new Request(`${ORIGIN}/api/match.json`, { method: 'POST', body: JSON.stringify({ request: REQUEST, sentTo: '@cf' }), signal }), env({ AI }));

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
    const { AI, sent } = fakeModel();
    const keys: string[] = [];
    const record = (success: boolean) => ({ limit: async ({ key }: { key: string }) => (keys.push(key), { success }) });
    await match({ request: REQUEST }, env({ AI, MATCH_LIMITER: record(false), MATCH_LIMITER_ALL: record(true) }), { 'cf-connecting-ip': '203.0.113.7' });
    // The shared limit was not touched: a blocked visitor must not use up everyone's matches.
    expect(keys).toEqual(['203.0.113.7']);
    // Every address in one IPv6 /64 belongs to the same visitor.
    expect(limiterKey('2001:db8:0:7::1')).toBe(limiterKey('2001:db8:0:7:aaaa:bbbb:cccc:dddd'));
    expect(limiterKey('2001:db8::1')).toBe('2001:db8:0:0::/64');
    expect(limiterKey('2001:db8:0:7::1')).not.toBe(limiterKey('2001:db8:0:8::1'));
    expect((await match({ request: REQUEST }, env({ AI }), { origin: 'https://example.com' })).res.status).toBe(403);
    for (const bad of [{}, { request: 'hi' }, { request: 'x'.repeat(2001) }, { request: 7 }]) expect((await match(bad, env({ AI }))).res.status).toBe(400);
    expect((await match({ request: 'x'.repeat(9000) }, env({ AI }))).res.status).toBe(413);
    expect((await handle(new Request(`${ORIGIN}/api/match.json`), env({ AI }))).status).toBe(405);
    expect(sent).toHaveLength(0);
  });
});
