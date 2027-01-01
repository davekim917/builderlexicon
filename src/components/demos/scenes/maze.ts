import { clamp, ease, type Step } from './clock';

export const SCREENS = 6;
export const STEPS: readonly Step[] = [
  { label: 'Join', at: 0, say: 'An app offers you a plan for $10 a month. One tap, and you are in.' },
  { label: 'Try to leave', at: 4600, say: 'A month later you want out. Behind the cancel button is another screen, and another. The big button always means stay.' },
  { label: 'Still paying', at: 12600, say: 'On the last one you tap the button that looks right. It keeps your plan, and you pay another $10.', point: 'A design made to trick you is a dark pattern.' },
  { label: 'The fix', at: 18400, say: 'Make leaving as easy as joining. One screen, one clear button, one tap.' },
];
export const END = 25500;
const [, LEAVE, PAYING, FIX] = STEPS.map((s) => s.at);

const PER = 1050;
export interface Now {
  /** Screens on show. */
  shown: number;
  /** Where the finger is, in screens; it taps on whole numbers. */
  finger: number;
  /** The finger is on the big button, not the small one. */
  big: boolean;
  tapped: boolean;
  taps: number;
  plan: 'none' | 'on' | 'cancelled';
  paid: number;
}
export function now(t: number): Now {
  if (t < LEAVE) {
    const on = t >= 2400;
    return { shown: 1, finger: 0, big: true, tapped: t >= 2200 && t < 2700, taps: on ? 1 : 0, plan: on ? 'on' : 'none', paid: on ? 10 : 0 };
  }
  if (t < FIX) {
    const k = (t - LEAVE - 900) / PER;
    const i = Math.max(0, Math.min(SCREENS - 1, Math.floor(k)));
    const slide = i + ease(clamp((k - i - 0.55) / 0.45));
    const stay = t >= PAYING + 1600;
    return {
      shown: Math.min(SCREENS, Math.max(1, i + 1 + (k - i > 0.5 ? 1 : 0))),
      finger: Math.min(SCREENS - 1, Math.max(0, slide)),
      big: t >= PAYING + 700,
      tapped: t < PAYING ? k >= 0 && k - i > 0.35 && k - i < 0.55 && i < SCREENS - 1 : t >= PAYING + 1400 && t < PAYING + 2000,
      taps: t < PAYING ? Math.max(0, Math.min(SCREENS - 1, Math.floor(k + 0.5))) : SCREENS - 1 + (stay ? 1 : 0),
      plan: 'on',
      paid: stay ? 20 : 10,
    };
  }
  const off = t >= FIX + 3000;
  return { shown: 1, finger: 0, big: true, tapped: t >= FIX + 2800 && t < FIX + 3300, taps: off ? 1 : 0, plan: off ? 'cancelled' : 'on', paid: 10 };
}
