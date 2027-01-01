import { clamp, ease, seeded, type Step } from './clock';

export const PEOPLE = 40;
export const BOTS = 160;
export const BUYERS = 4;
export const STEPS: readonly Step[] = [
  { label: 'Normal', at: 0, say: 'On a normal day 40 people visit your shop, and 4 of them buy. That is 1 in 10.' },
  { label: 'Visits jump', at: 5200, say: 'The next day there are 200 visits. It looks like your best day ever.' },
  { label: 'Sales don’t', at: 10200, say: 'But there are still only 4 sales. Now just 1 in 50 buys, and it looks as if something broke.' },
  { label: 'The fix', at: 16000, say: 'Most of those visits were bots: programs that open pages and never buy. Set them aside before you count, and it is 1 in 10 again.', point: 'Nothing was broken.' },
];
export const END = 25000;
const [, JUMP, , FIX] = STEPS.map((s) => s.at);

export const COLS = 20;
export const ROWS = 10;
/** Which spots in the crowd are people. The rest stay empty until the bots come. */
const order = (() => {
  const r = seeded(11);
  return Array.from({ length: COLS * ROWS }, (_, i) => ({ i, k: r() })).sort((a, b) => a.k - b.k).map((x) => x.i);
})();
export const IS_PERSON: readonly boolean[] = (() => {
  const s = new Set(order.slice(0, PEOPLE));
  return Array.from({ length: COLS * ROWS }, (_, i) => s.has(i));
})();
/** Place of each visit among its own kind, in reading order. */
export const RANK: readonly number[] = (() => {
  let p = 0;
  let b = 0;
  return IS_PERSON.map((x) => (x ? p++ : b++));
})();
/** People who buy, by their place among the people. */
export const BUYS: ReadonlySet<number> = new Set([5, 14, 23, 34]);

export interface Now {
  people: number;
  bots: number;
  sales: number;
  /** How far the bots have been moved aside, from 0 to 1. */
  aside: number;
  /** Visits that go into the sum. The bots leave it as they are set aside, halfway over. */
  counted: number;
}
export function now(t: number): Now {
  const people = Math.round(PEOPLE * clamp((t - 300) / 2000));
  const bots = Math.round(BOTS * ease((t - JUMP - 500) / 2600));
  const aside = ease((t - FIX - 2400) / 2200);
  return { people, bots, aside, sales: t < 2800 ? 0 : Math.min(BUYERS, 1 + Math.floor((t - 2800) / 350)), counted: aside > 0.5 ? people : people + bots };
}
