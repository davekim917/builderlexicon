/**
 * Cache stampede, one dot per request. Where every dot is depends only on the mode and the clock, so the demo can be
 * played, scrubbed or shown as a still from the same function.
 */
export const REQUESTS = 5000;
export const SERVERS = 40;
export const CONNECTIONS = 100;
export const QUERY_MS = 800;
/** The key expires at 0. Before that the cache answers; the 5,000 requests land in the 600 ms after it. */
export const START = -300;
export const END = 1200;
const BURST_MS = 600;
const BEFORE = 700;
const FALL = 120;
const RISE = 170;

export type Mode = 'none' | 'server' | 'lease';
export type Tone = 'ink' | 'bad' | 'ok';

export interface Dot {
  /** When it reaches the cache. */
  at: number;
  server: number;
  /** Sub-column inside the server, 0 to 1. */
  lane: number;
  /** Order of arrival on its server: 0 asks the database, the rest can wait on it. */
  rank: number;
  /** Order of arrival overall. */
  order: number;
}

/** Small seeded generator, so the server, the browser and the tests agree. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(): { dots: Dot[]; before: Dot[]; first: number[] } {
  const rnd = seeded(7);
  // Balanced like a round-robin load balancer, in shuffled order.
  const servers = Array.from({ length: REQUESTS }, (_, i) => i % SERVERS);
  for (let i = servers.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [servers[i], servers[j]] = [servers[j], servers[i]];
  }
  const times = Array.from({ length: REQUESTS }, () => rnd() * BURST_MS).sort((a, b) => a - b);
  const seen = new Array<number>(SERVERS).fill(0);
  const first = new Array<number>(SERVERS).fill(0);
  const dots = times.map((at, order) => {
    const server = servers[order];
    const rank = seen[server]++;
    if (rank === 0) first[server] = at;
    return { at, server, lane: rnd(), rank, order };
  });
  const before = Array.from({ length: BEFORE }, (_, order) => ({ at: START - 60 + rnd() * (60 - START), server: Math.floor(rnd() * SERVERS), lane: rnd(), rank: 0, order }));
  return { dots, before, first };
}
export const { dots: DOTS, before: HITS, first: FIRST } = build();

/** When the first rebuild is back in the cache, or never. */
export const refilledAt = (mode: Mode): number => (mode === 'none' ? Infinity : DOTS[0].at + FALL + QUERY_MS);
const backAt = (mode: Mode, d: Dot): number => (mode === 'server' ? FIRST[d.server] + FALL + QUERY_MS + (d.rank % 25) * 2 : d.at);

const asks = (mode: Mode, d: Dot): boolean => mode === 'none' || (mode === 'server' ? d.rank === 0 : d.order === 0);

export interface Readout {
  queries: number;
  served: number;
  waiting: number;
  cache: 'fresh' | 'expired' | 'stale';
}

export function readout(mode: Mode, t: number): Readout {
  let queries = 0;
  let served = 0;
  for (const d of DOTS) {
    if (asks(mode, d) && t >= d.at) queries++;
    if (mode !== 'none' && t >= backAt(mode, d)) served++;
  }
  return {
    queries,
    served,
    waiting: Math.max(0, mode === 'none' ? queries - CONNECTIONS : 0),
    cache: t < 0 || t >= refilledAt(mode) ? 'fresh' : mode === 'lease' ? 'stale' : 'expired',
  };
}

/** Stage geometry in CSS pixels. Heights are fixed so the labels beside the stage line up at any width. */
export const STAGE = { h: 384, servers: 14, line: 184, cacheH: 10, pool: 342, poolH: 34 } as const;

export interface Placed {
  x: number;
  y: number;
  tone: Tone;
  a: number;
  big?: boolean;
}
export interface Slot {
  /** How far the query has got, 0 to 1. */
  done: number;
  tone: Tone;
}

export interface Layout {
  w: number;
  across: number;
  pitch: number;
  /** Stack height of each dot, waiting on its server and piled on the database. */
  stack: Int16Array;
  pile: Int16Array;
}

export function layout(w: number): Layout {
  const col = w / SERVERS;
  const per = REQUESTS / SERVERS;
  let across = 2;
  let pitch = (col * 0.84) / 2;
  // Dots as large as they can be while the tallest stack still fits between the servers and the cache.
  while ((per / across) * pitch > 112) {
    across++;
    pitch = (col * 0.84) / across;
  }
  const stack = new Int16Array(REQUESTS);
  const pile = new Int16Array(REQUESTS);
  const held = new Int16Array(SERVERS * across);
  const piled = new Int16Array(SERVERS * across);
  DOTS.forEach((d, i) => {
    const c = d.server * across + Math.min(across - 1, Math.floor(d.lane * across));
    if (d.rank > 0) stack[i] = held[c]++;
    if (d.order >= CONNECTIONS) pile[i] = piled[c]++;
  });
  return { w, across, pitch, stack, pile };
}

const POOL_COLS = CONNECTIONS / 2;
export const slotBox = (i: number, w: number) => {
  const cw = w / POOL_COLS;
  return { x: (i % POOL_COLS) * cw, y: STAGE.pool + Math.floor(i / POOL_COLS) * (STAGE.poolH / 2), w: cw - 2, h: STAGE.poolH / 2 - 2 };
};
/** Spread a few queries over the pool, so forty of them do not look like a full half of it. */
const slotOf = (mode: Mode, d: Dot) => (mode === 'none' ? (d.order * 37) % CONNECTIONS : mode === 'server' ? Math.floor(d.server * 2.5) : 24);

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function slots(mode: Mode, t: number): (Slot | undefined)[] {
  const out = new Array<Slot | undefined>(CONNECTIONS).fill(undefined);
  for (const d of DOTS) {
    if (!asks(mode, d) || (mode === 'none' && d.order >= CONNECTIONS)) continue;
    const run = t - d.at - FALL;
    if (run < 0) continue;
    // A hundred copies of a heavy query slow each other down: none gets back within the clip.
    out[slotOf(mode, d)] = mode === 'none' ? { done: 0.42 * (1 - Math.exp(-run / 420)), tone: 'bad' } : { done: clamp(run / QUERY_MS), tone: run >= QUERY_MS ? 'ok' : 'ink' };
  }
  return out;
}

export function place(mode: Mode, t: number, l: Layout, emit: (p: Placed) => void): void {
  const col = l.w / SERVERS;
  const left = (d: Dot) => d.server * col + col * 0.08 + Math.min(l.across - 1, Math.floor(d.lane * l.across)) * l.pitch;
  const floor = STAGE.line - l.pitch - 3;
  const rise = (x: number, y: number, since: number) => {
    const k = clamp(since / RISE);
    if (k < 1) emit({ x, y: y - k * 74, tone: 'ok', a: 1 - k * k });
  };
  const fall = (x: number, at: number, to: number) => {
    // Constant speed from above the stage, so a burst reads as rain and not as a bounce.
    const y = floor - ((at - t) / FALL) * floor;
    if (y > STAGE.servers) emit({ x, y: Math.min(y, to), tone: 'ink', a: 1 });
  };

  for (const d of HITS) {
    if (t < d.at) fall(left(d), d.at, floor);
    else rise(left(d), floor, t - d.at);
  }

  DOTS.forEach((d, i) => {
    const x = left(d);
    if (asks(mode, d)) {
      const piled = mode === 'none' && d.order >= CONNECTIONS;
      const s = slotBox(slotOf(mode, d), l.w);
      const toX = piled ? x : s.x + s.w / 2;
      const toY = piled ? STAGE.pool - 7 - (l.pile[i] + 1) * l.pitch : s.y;
      if (t < d.at) return fall(x, d.at, floor);
      const k = (t - d.at) / FALL;
      if (k < 1) return emit({ x: x + (toX - x) * k, y: floor + (toY - floor) * k * k, tone: 'ink', a: 1, big: mode !== 'none' });
      if (piled) return emit({ x, y: toY, tone: 'bad', a: 1 });
      const back = (t - d.at - FALL - QUERY_MS) / 90;
      if (mode !== 'none' && back >= 0 && back < 1) emit({ x: toX, y: toY + (floor - toY) * back, tone: 'ok', a: 1, big: true });
      return;
    }
    const rest = mode === 'server' ? floor - l.stack[i] * l.pitch : floor;
    if (t < d.at) return fall(x, d.at, rest);
    const back = backAt(mode, d);
    if (t < back) return emit({ x, y: rest, tone: 'ink', a: 0.72 });
    rise(x, rest, t - back);
  });
}
