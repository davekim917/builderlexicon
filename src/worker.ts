/** Cloudflare Worker entry. Only a default export: workerd treats named exports as entrypoints. */
import { handle } from './router';

export default {
  async fetch(request: Request): Promise<Response> {
    try {
      const res = await handle(request);
      if (request.method.toUpperCase() === 'HEAD') return new Response(null, { status: res.status, headers: res.headers });
      return res;
    } catch (err) {
      console.error('[datalexicon] unhandled error', err);
      return new Response(JSON.stringify({ error: 'internal_error', message: err instanceof Error ? err.message : String(err) }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      });
    }
  },
};
