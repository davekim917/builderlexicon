/** Cloudflare Worker entry. Only a default export: workerd treats named exports as entrypoints. */
import { handle, type WorkerEnv } from './router';

export default {
  async fetch(request: Request, env?: WorkerEnv, ctx?: { waitUntil(work: Promise<unknown>): void }): Promise<Response> {
    try {
      const res = await handle(request, env, ctx);
      if (request.method.toUpperCase() === 'HEAD') return new Response(null, { status: res.status, headers: res.headers });
      return res;
    } catch (err) {
      console.error('[builderlexicon] unhandled error', err);
      return new Response(JSON.stringify({ error: 'internal_error', message: 'Something went wrong on our side.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      });
    }
  },
};
