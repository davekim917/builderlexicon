import { arrives, type Move, type Step } from './clock';

export const ROWS = 12;
export const STEPS: readonly Step[] = [
  { label: 'The list', at: 0, say: `A page shows ${ROWS} orders. The code makes one trip to the database and comes back with the whole list.` },
  { label: 'One by one', at: 4800, say: 'Each order also needs its customer’s name. The code fetches the first name, then goes back for the second, then the third.' },
  {
    label: 'It adds up',
    at: 9400,
    say: `${ROWS} orders cost ${ROWS + 1} trips. A list of 500 would cost 501, and the page would crawl.`,
    point: 'One trip for the list plus one for every row: the N+1 problem.',
  },
  { label: 'The fix', at: 16400, say: 'Ask for all the names in one go. That makes two trips, however long the list gets.' },
];
export const END = 23000;
const [, ONE, , FIX] = STEPS.map((s) => s.at);

export type Spot = 'page' | 'db';
const there = (at: number, ms: number, tone: 'ink' | 'bad' = 'ink', tag?: string): Move<Spot>[] => [
  { from: 'page', to: 'db', at, ms, tone, tag },
  { from: 'db', to: 'page', at: at + ms + 60, ms, tone, page: true },
];
/** The first few trips are slow enough to follow, the rest hurry. */
const TRIPS = Array.from({ length: ROWS }, (_, i) => (i < 3 ? { at: ONE + 700 + i * 1150, ms: 480 } : { at: ONE + 700 + 3450 + (i - 3) * 560, ms: 230 }));
const LIST = there(700, 700, 'ink', 'the list');
const LIST_AGAIN = there(FIX + 500, 600, 'ink', 'the list');
const NAMES = there(FIX + 2200, 600, 'ink', 'all 12 names');
const SINGLES = TRIPS.map((x, i) => there(x.at, x.ms, i > 2 ? 'bad' : 'ink', i < 3 ? `name ${i + 1}` : undefined));
export const MOVES: readonly Move<Spot>[] = [...LIST, ...SINGLES.flat(), ...LIST_AGAIN, ...NAMES];

export interface Now {
  /** Trips to the database since the page was opened. */
  trips: number;
  /** The orders are on the page. */
  listed: boolean;
  /** How many of them have a customer's name. */
  named: number;
}
export function now(t: number): Now {
  const start = t < FIX ? 0 : FIX;
  const back = (m: readonly Move<Spot>[]) => t >= arrives(m[1]);
  return {
    trips: MOVES.filter((m) => m.to === 'db' && m.at >= start && t >= arrives(m)).length,
    listed: t < FIX ? back(LIST) : back(LIST_AGAIN),
    named: t < FIX ? SINGLES.filter(back).length : back(NAMES) ? ROWS : 0,
  };
}
