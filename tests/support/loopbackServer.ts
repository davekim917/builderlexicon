import { createServer, type Server } from 'node:http';
import { execFile } from 'node:child_process';
import { handle } from '../../src/router';

/** Loopback-only HTTP bridge to the in-process router, so CLI child processes hit real routes without the network. */
export async function startLoopbackRouter(): Promise<{ origin: string; close: () => void }> {
  let origin = '';
  const server: Server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const r = await handle(
      new Request(`${origin}${req.url}`, { method: req.method, headers: req.headers as Record<string, string>, body: chunks.length ? Buffer.concat(chunks) : undefined }),
    );
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  const addr = server.address();
  origin = `http://127.0.0.1:${typeof addr === 'object' && addr ? addr.port : 0}`;
  return { origin, close: () => server.close() };
}

export type RunResult = { code: number; stdout: string; stderr: string };

/** Runs a node script with an environment scrubbed to PATH plus `env`; `nodeArgs` go before the script path. */
export function runNode(script: string, args: string[], opts: { cwd: string; env?: Record<string, string>; input?: string; nodeArgs?: string[] }): Promise<RunResult> {
  return new Promise((resolve) => {
    const child = execFile(process.execPath, [...(opts.nodeArgs ?? []), script, ...args], { env: { PATH: process.env.PATH ?? '', ...opts.env }, cwd: opts.cwd, timeout: 20_000 }, (err, stdout, stderr) =>
      resolve({ code: err ? (typeof (err as { code?: unknown }).code === 'number' ? (err as { code: number }).code : 1) : 0, stdout, stderr }),
    );
    if (opts.input !== undefined) child.stdin!.end(opts.input);
  });
}
