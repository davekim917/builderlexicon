import { handle } from '../src/router';

const ORIGIN = 'https://builderlexicon.com';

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
