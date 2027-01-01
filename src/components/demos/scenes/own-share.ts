import { type Step } from './clock';

/** Requests the server can work on at the same time. */
export const SLOTS = 12;
export const APPS = ['App A', 'App B', 'App C'] as const;
export const TOKENS = 4;
export const STEPS: readonly Step[] = [
  { label: 'Normal', at: 0, say: 'Three apps use the same server. It can work on 12 requests at a time, which is plenty, so everyone gets an answer.' },
  { label: 'One goes wild', at: 5600, say: 'Then app B has a bug. It asks, and asks again, and never stops.' },
  { label: 'No room left', at: 10200, say: 'App B now fills the whole server. Apps A and C did nothing wrong, but they are turned away.' },
  { label: 'The fix', at: 15600, say: 'Give each app its own 4 tokens. A request costs one, and they come back slowly. When B runs out it has to wait, and A and C get through.', point: 'That is rate limiting.' },
];
export const END = 25500;
const [, WILD, , FIX] = STEPS.map((s) => s.at);

export const TRIP = 800;
const WORK = 1500;
export interface Ask {
  app: 0 | 1 | 2;
  at: number;
}
const every = (app: 0 | 1 | 2, from: number, to: number, gap: number): Ask[] => Array.from({ length: Math.ceil((to - from) / gap) }, (_, i) => ({ app, at: from + i * gap }));
export const ASKS: readonly Ask[] = [
  ...every(0, 450, END, 1400),
  ...every(2, 1050, END, 1400),
  ...every(1, 750, WILD + 600, 1400),
  ...every(1, WILD + 700, END, 100),
].sort((a, b) => a.at - b.at);

type Fate = 'served' | 'full' | 'wait';
export interface Judged extends Ask {
  fate: Fate;
  slot: number;
  /** When it gets to the server, or to the tokens if it goes no further. */
  lands: number;
  /** Tokens this app has after the request. */
  left: number;
}
/** What becomes of every request, worked out once in order. */
export const JUDGED: readonly Judged[] = (() => {
  const until = Array<number>(SLOTS).fill(0);
  const tokens = [TOKENS, TOKENS, TOKENS];
  const seen = [FIX, FIX, FIX];
  return ASKS.map((a) => {
    const limited = a.at >= FIX + 1400;
    if (limited) {
      tokens[a.app] = Math.min(TOKENS, tokens[a.app] + (a.at - seen[a.app]) / 1300);
      seen[a.app] = a.at;
      if (tokens[a.app] < 1) return { ...a, fate: 'wait', slot: -1, lands: a.at + TRIP / 2, left: tokens[a.app] };
      tokens[a.app] -= 1;
    }
    const lands = a.at + TRIP;
    const slot = until.findIndex((u) => u <= lands);
    if (slot < 0) return { ...a, fate: 'full', slot, lands, left: tokens[a.app] };
    until[slot] = lands + WORK;
    return { ...a, fate: 'served', slot, lands, left: tokens[a.app] };
  });
})();

export interface Now {
  /** Which app each place on the server is working for. */
  slots: (0 | 1 | 2 | undefined)[];
  /** The last answer each app got. */
  last: (Fate | undefined)[];
  tokens: number[] | undefined;
  travelling: Judged[];
}
export function now(t: number): Now {
  const slots = Array<0 | 1 | 2 | undefined>(SLOTS).fill(undefined);
  const last = Array<Fate | undefined>(3).fill(undefined);
  const left = [TOKENS, TOKENS, TOKENS];
  for (const j of JUDGED) {
    if (j.at > t) break;
    if (j.at >= FIX + 1400 && t >= j.at + TRIP / 2) left[j.app] = j.left;
    if (t < j.lands) continue;
    last[j.app] = j.fate;
    if (j.fate === 'served' && t < j.lands + WORK) slots[j.slot] = j.app;
  }
  return { slots, last, tokens: t >= FIX + 900 ? left.map(Math.floor) : undefined, travelling: JUDGED.filter((j) => j.at <= t && t < j.lands) };
}
