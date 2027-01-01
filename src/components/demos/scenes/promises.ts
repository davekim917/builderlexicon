import { clamp, ease, type Step } from './clock';

/** Share of the company each investor is promised, in percent, before the big round. */
export const DEALS = [10, 10, 15] as const;
/** Share the big round buys of everything. */
export const ROUND = 20;
export const STEPS: readonly Step[] = [
  { label: 'You own it all', at: 0, say: 'You and your co-founder own the whole company.' },
  { label: 'Easy money', at: 4200, say: 'Three investors give you money now for a share later: 10%, 10% and 15%. Nothing changes hands yet, so it feels like you still own it all.' },
  { label: 'The bill', at: 11600, say: 'Then a big investor buys 20%. All three promises turn into shares at the same moment, and they come out of your part.', point: 'You are left with 52%.' },
  { label: 'The fix', at: 19000, say: 'Before you sign each one, work out what you would own after the big round. You see the third deal coming, and can turn it down.' },
];
export const END = 28500;
const [, EASY, BILL, FIX] = STEPS.map((s) => s.at);

/** What the founders own once `n` promises and the big round have turned into shares. */
export const keep = (n: number): number => ((100 - DEALS.slice(0, n).reduce((a, b) => a + b, 0)) * (100 - ROUND)) / 100;

export interface Now {
  /** Promises signed. */
  signed: number;
  /** How far the promises have become shares, and the round has come in, from 0 to 1. */
  turned: number;
  round: number;
  /** The sum is worked out ahead for each deal. */
  ahead: boolean;
  /** The third deal was turned down. */
  refused: boolean;
}
export function now(t: number): Now {
  if (t < BILL) return { signed: t < EASY ? 0 : Math.min(3, Math.floor(clamp((t - EASY) / 5400) * 3.99)), turned: 0, round: 0, ahead: false, refused: false };
  if (t < FIX) return { signed: 3, turned: ease((t - BILL - 800) / 1800), round: ease((t - BILL - 3200) / 1500), ahead: false, refused: false };
  const s = t - FIX;
  return { signed: s < 1200 ? 0 : s < 3000 ? 1 : 2, turned: 0, round: 0, ahead: true, refused: s >= 5600 };
}
/** The founders' share as the stage shows it at a moment. */
export const share = (n: Now): number => {
  const sum = DEALS.slice(0, n.signed).reduce((a, b) => a + b, 0);
  return (100 - sum * n.turned) * (1 - (ROUND / 100) * n.round);
};
