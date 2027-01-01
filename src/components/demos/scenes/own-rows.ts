import { arrives, type Move, type Step } from './clock';

export const OWNERS = ['Ana', 'Ben', 'Ana', 'Cleo', 'Ben', 'Cleo'] as const;
export const STEPS: readonly Step[] = [
  { label: 'Normal', at: 0, say: 'Ana opens an app to see her orders. The app asks the database for Ana’s rows only, and shows her those two.' },
  { label: 'Around the app', at: 5800, say: 'But the app is not the only way in. Ben skips it and asks the database himself: “Give me all the orders.”' },
  { label: 'It tells all', at: 10600, say: 'The database does what it is asked. Ben now has everyone’s orders, because only the app knew the rule.' },
  { label: 'The fix', at: 16200, say: 'Put the rule on the table itself: you only ever get your own rows. Ben asks for everything again, and gets his two.', point: 'That is row-level security.' },
];
export const END = 25000;
const [, AROUND, ALL, FIX] = STEPS.map((s) => s.at);

export type Spot = 'who' | 'app' | 'table' | 'under' | 'back';
const out = (at: number, n: number, tone: 'ink' | 'bad' | 'ok'): Move<Spot>[] => Array.from({ length: n }, (_, i) => ({ from: 'back', to: 'under', at: at + i * 320, ms: 900, page: true, tone }));
export const MOVES: readonly Move<Spot>[] = [
  { from: 'who', to: 'app', at: 600, tag: 'my orders' },
  { from: 'app', to: 'table', at: 1500, ms: 800, tag: 'only Ana’s' },
  { from: 'table', to: 'app', at: 2700, ms: 750, page: true },
  { from: 'table', to: 'app', at: 2950, ms: 750, page: true },
  { from: 'app', to: 'who', at: 3900, page: true },
  { from: 'under', to: 'back', at: AROUND + 1400, ms: 1300, tone: 'bad', tag: 'all orders' },
  ...out(ALL + 500, OWNERS.length, 'bad'),
  { from: 'under', to: 'back', at: FIX + 2200, ms: 1300, tone: 'bad', tag: 'all orders' },
  ...out(FIX + 4200, 2, 'ok'),
];

export interface Now {
  who: 'Ana' | 'Ben';
  /** Rows this person has been handed, as places in the table. */
  got: number[];
  /** The rule sits on the table. */
  rule: boolean;
  /** The table is checking whose rows are whose. */
  picked: boolean;
}
export function now(t: number): Now {
  const who = t < AROUND ? 'Ana' : 'Ben';
  const mine = OWNERS.flatMap((o, i) => (o === who ? [i] : []));
  const landed = (from: number, all: readonly number[]) => all.slice(0, MOVES.filter((m) => m.at >= from && m.from === 'back' && t >= arrives(m)).length);
  const got = t < AROUND ? (t >= 4550 ? mine : []) : t < ALL ? [] : t < FIX ? landed(ALL, OWNERS.map((_, i) => i)) : landed(FIX, mine);
  return { who, got, rule: t >= FIX + 900, picked: t < AROUND ? t >= 2300 : t >= FIX + 3500 };
}
