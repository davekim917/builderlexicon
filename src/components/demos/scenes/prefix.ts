import { clamp, type Step } from './clock';

/** Blocks of instructions that are the same in every request. */
export const RULES = 9;
/** Cents for a block read fresh, and for one that was saved. */
export const FRESH = 10;
export const SAVED = 1;

export const STEPS: readonly Step[] = [
  { label: 'First time', at: 0, say: 'Every time you ask an AI something, it reads the whole message from the top: your long instructions, then your question. You pay for every block.' },
  { label: 'Saved', at: 7000, say: 'The next message starts with the same instructions. Those are saved from last time, so they cost almost nothing.', point: 'That is prompt caching.' },
  { label: 'One small change', at: 13600, say: 'Then someone puts the time at the top. It is different in every message, so nothing after it counts as the same. You pay full price for all of it.' },
  { label: 'The fix', at: 20600, say: 'Put whatever changes at the end. From the next message on, the start is the same again and the saving is back.' },
];
export const END = 28500;
const [, AGAIN, CHANGE, FIX] = STEPS.map((s) => s.at);

export type Kind = 'rule' | 'time' | 'ask';
export interface Block {
  kind: Kind;
  saved: boolean;
}
const rules = (saved: boolean): Block[] => Array.from({ length: RULES }, () => ({ kind: 'rule', saved }));
const ask: Block = { kind: 'ask', saved: false };
const time: Block = { kind: 'time', saved: false };
/** The message in each step, top block first. */
export const MESSAGES: readonly (readonly Block[])[] = [
  [...rules(false), ask],
  [...rules(true), ask],
  [time, ...rules(false), ask],
  [...rules(true), time, ask],
];
export const cents = (b: readonly Block[]) => b.reduce((n, x) => n + (x.saved ? SAVED : FRESH), 0);

export interface Now {
  message: number;
  /** Blocks read so far. */
  read: number;
  cost: number;
}
export function now(t: number): Now {
  const message = t < AGAIN ? 0 : t < CHANGE ? 1 : t < FIX ? 2 : 3;
  const b = MESSAGES[message];
  const read = Math.floor(b.length * clamp((t - [0, AGAIN, CHANGE, FIX][message] - 1300) / (b.length * 300)));
  return { message, read, cost: cents(b.slice(0, read)) };
}
