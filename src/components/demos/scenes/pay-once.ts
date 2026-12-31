import { arrives, type Move, type Step } from './clock';

export const STEPS: readonly Step[] = [
  { label: 'Normal', at: 0, say: 'You press Pay once. The shop charges your card $40 and sends back a receipt.' },
  { label: 'Lost reply', at: 5200, say: 'This time the card is charged, but the receipt gets lost on its way back. The app only sees that no answer came.' },
  { label: 'Paid twice', at: 10800, say: 'So the app does the sensible thing and tries again. The shop takes it for a new order and charges the card a second time.' },
  {
    label: 'The fix',
    at: 16800,
    say: 'Give each payment its own number, and send the same number on a retry. The shop sees that 71 is already paid, and just sends the receipt again.',
    point: 'Asking twice now does the same as asking once. That is idempotency.',
  },
];
export const END = 26000;
const [, LOST, AGAIN, FIX] = STEPS.map((s) => s.at);

export type Spot = 'app' | 'shop' | 'card';
const trip = (at: number, end: 'paid' | 'lost', tag?: string, bad?: boolean): Move<Spot>[] => [
  { from: 'app', to: 'shop', at, tag },
  { from: 'shop', to: 'card', at: at + 800, tone: bad ? 'bad' : 'ink', tag: '$40' },
  { from: 'shop', to: 'app', at: at + 1650, page: true, lost: end === 'lost' ? 0.55 : undefined },
];
export const MOVES: readonly Move<Spot>[] = [
  ...trip(600, 'paid'),
  ...trip(LOST + 500, 'lost'),
  ...trip(AGAIN + 500, 'paid', 'again', true),
  ...trip(FIX + 500, 'lost', 'no. 71'),
  { from: 'app', to: 'shop', at: FIX + 3700, tag: 'no. 71' },
  { from: 'shop', to: 'app', at: FIX + 4900, page: true, tone: 'ok' },
];

export interface Now {
  /** Times the card has been charged for this order. */
  charges: number;
  app: 'Pay $40' | 'Waiting' | 'No reply' | 'Paid';
  /** Orders the shop thinks it has. */
  orders: number;
  /** The receipt vanished and nothing has been sent since. */
  dropped: boolean;
  /** The shop has written the payment's number down. */
  noted: boolean;
  /** The shop is looking the number up and finds it. */
  known: boolean;
}

export function now(t: number): Now {
  // The retry belongs to the order whose receipt was lost.
  const start = t < LOST ? 0 : t < FIX ? LOST : FIX;
  const mine = MOVES.filter((m) => m.at >= start && m.at <= t);
  const last = mine.filter((m) => m.from === 'app' || m.to === 'app').at(-1);
  const answered = last?.to === 'app' && t >= arrives(last);
  const seen = mine.filter((m) => m.to === 'shop' && t >= arrives(m)).length;
  return {
    orders: t < FIX ? seen : Math.min(1, seen),
    dropped: Boolean(answered && last?.lost !== undefined),
    charges: mine.filter((m) => m.to === 'card' && t >= arrives(m)).length,
    app: !last ? 'Pay $40' : !answered ? 'Waiting' : last.lost === undefined ? 'Paid' : 'No reply',
    noted: t >= FIX + 500 + 1450,
    known: t >= FIX + 4350 && t < FIX + 5400,
  };
}
