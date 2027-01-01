import { arrives, type Move, type Step } from './clock';

export const STEPS: readonly Step[] = [
  { label: 'Normal', at: 0, say: 'You sign in to your bank by typing a password. The bank checks that it is right and lets you in.' },
  { label: 'A fake page', at: 5200, say: 'Then a message sends you to a page that looks exactly like your bank. You can’t tell, so you type your password there.' },
  { label: 'Money gone', at: 11400, say: 'Now a thief has your password. They type it in at the real bank, and the bank lets them in as you.' },
  { label: 'The fix', at: 17000, say: 'With a passkey there is nothing to type. Your phone keeps a key for the real address and never sends it, only proof that it has it. The fake page gets nothing.', point: 'The real bank still opens with a tap.' },
];
export const END = 27500;
const [, FAKE, GONE, FIX] = STEPS.map((s) => s.at);

export type Spot = 'you' | 'bank' | 'fake' | 'stop';
export const MOVES: readonly Move<Spot>[] = [
  { from: 'you', to: 'bank', at: 700, ms: 1000, tag: 'password' },
  { from: 'bank', to: 'you', at: 2300, ms: 900, page: true },
  { from: 'fake', to: 'you', at: FAKE + 600, ms: 1000, tone: 'bad', tag: 'sign in here' },
  { from: 'you', to: 'fake', at: FAKE + 3000, ms: 1100, tone: 'bad', tag: 'password' },
  { from: 'fake', to: 'bank', at: GONE + 600, ms: 900, tone: 'bad' },
  { from: 'bank', to: 'fake', at: GONE + 2200, ms: 900, tone: 'bad' },
  { from: 'fake', to: 'you', at: FIX + 800, ms: 1000, tone: 'bad', tag: 'sign in here' },
  { from: 'you', to: 'stop', at: FIX + 2800, ms: 600, tone: 'ok' },
  { from: 'you', to: 'bank', at: FIX + 6200, ms: 1000, tone: 'ok', tag: 'signed proof' },
  { from: 'bank', to: 'you', at: FIX + 7600, ms: 900, tone: 'ok', page: true },
];

export interface Now {
  /** What the thief is holding. */
  stolen: 'nothing' | 'password' | 'money';
  balance: number;
  /** You are signed in at the real bank. */
  inside: boolean;
  /** The phone has just looked for a key for the fake address and found none. */
  refused: boolean;
}
export function now(t: number): Now {
  const start = t < FAKE ? 0 : t < FIX ? FAKE : FIX;
  const done = MOVES.filter((m) => m.at >= start && t >= arrives(m));
  const went = (from: Spot, to: Spot) => done.some((m) => m.from === from && m.to === to);
  const money = went('bank', 'fake');
  return {
    stolen: money ? 'money' : went('you', 'fake') ? 'password' : 'nothing',
    balance: money ? 0 : 900,
    inside: went('bank', 'you'),
    refused: went('you', 'stop') && t < FIX + 6200,
  };
}
