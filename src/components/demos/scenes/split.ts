import { ease, type Step } from './clock';

/** Of 100 people shown each page: how many were on each device, and how many of those bought. */
export const TEST = {
  old: { computer: { n: 80, buy: 40 }, phone: { n: 20, buy: 2 } },
  new: { computer: { n: 20, buy: 12 }, phone: { n: 80, buy: 16 } },
} as const;
/** The same rates with half of each page's people on each device. */
export const FAIR = {
  old: { computer: { n: 50, buy: 25 }, phone: { n: 50, buy: 5 } },
  new: { computer: { n: 50, buy: 30 }, phone: { n: 50, buy: 10 } },
} as const;
export type PageName = keyof typeof TEST;
export type Device = 'computer' | 'phone';
export const sold = (d: typeof TEST | typeof FAIR, p: PageName) => d[p].computer.buy + d[p].phone.buy;
export const rate = (d: typeof TEST | typeof FAIR, p: PageName, v: Device) => Math.round((100 * d[p][v].buy) / d[p][v].n);

export const STEPS: readonly Step[] = [
  { label: 'The test', at: 0, say: 'You try a new page against the old one, with 100 people each. The old page sells to 42 and the new one to 28. The new page looks worse.' },
  { label: 'Split it', at: 7000, say: 'Now look at computers and phones apart. The new page does better on computers, and better on phones too.' },
  { label: 'How?', at: 14000, say: 'The new page was mostly shown on phones, where few people buy anything. That dragged its total down.', point: 'Better in every group, worse overall: that is Simpson’s paradox.' },
  { label: 'The fix', at: 21000, say: 'Compare like with like. Show both pages to the same mix of computers and phones, and the better page comes out ahead.' },
];
export const END = 29000;
const [, SPLIT, HOW, FIX] = STEPS.map((s) => s.at);

export interface Now {
  /** People on stage for each page. */
  shown: number;
  bought: boolean;
  /** How far the two devices have moved apart, from 0 to 1. */
  apart: number;
  /** The rates are written under each group. */
  rates: boolean;
  /** Phones are pointed out. */
  why: boolean;
  fair: boolean;
}
export function now(t: number): Now {
  const fair = t >= FIX + 900;
  return {
    shown: Math.round(100 * ease((t - 300) / 2200)),
    bought: t >= 2900,
    apart: ease((t - SPLIT - 600) / 1600),
    rates: t >= SPLIT + 2600,
    why: t >= HOW + 600 && t < FIX,
    fair,
  };
}
