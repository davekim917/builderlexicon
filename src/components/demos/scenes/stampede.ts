import { clamp, ease, seeded, type Step } from './clock';

/**
 * Cache stampede with few enough people to follow each one. Everything on screen is worked out from the clock alone.
 */
export const PEOPLE = 48;
/** Queries the database runs at once. */
export const SLOTS = 4;

export const STEPS: readonly Step[] = [
  { label: 'Normal', at: 0, say: 'People open the same page. The cache keeps a finished copy and hands it out. The database, which has to build the page from scratch, is left alone.' },
  { label: 'Copy expires', at: 5000, say: 'The copy is only kept for a while, so that it never gets too old. Now its time is up, and the cache is empty.' },
  { label: 'Stampede', at: 8000, say: 'Everyone finds the cache empty and asks the database to build the same page, all at once. It chokes, and nobody gets an answer.', point: 'That rush is a cache stampede.' },
  { label: 'The fix', at: 15000, say: 'Let the first request through and make the rest wait. The database builds the page once, the cache has a copy again, and everyone gets it.' },
];
export const END = 22000;
const [, EXPIRE, RUSH, FIX] = STEPS.map((s) => s.at);
const RUNS_OUT = EXPIRE + 1100;
const HOP = 550;
const LOOK = 160;
const BUILD = 1500;

const rnd = seeded(11);
/** When each person asks, in the calm first step and in a rush. The first person is first in both. */
const CALM = Array.from({ length: PEOPLE }, (_, i) => (i ? 300 + rnd() * 3100 : 300));
const HURRY = Array.from({ length: PEOPLE }, (_, i) => (i ? 260 + rnd() * 900 : 150));
/** Place in line, by who asked first. */
const ORDER = HURRY.map((h) => HURRY.filter((x) => x < h).length);

/** The one fetch in the fix: asks, finds nothing, goes to the database, comes back. */
const LEAVES = FIX + HURRY[0] + HOP + LOOK;
const BACK = LEAVES + HOP + BUILD;
export const REFILLED = BACK + HOP;
const handedOut = (i: number) => REFILLED + 120 + ORDER[i] * 18;

export type Where = 'to-cache' | 'at-cache' | 'to-db' | 'queued' | 'in-db' | 'from-db' | 'home';
export interface Ask {
  where: Where;
  /** How far along the move, 0 to 1. */
  k: number;
}

/** Where a person's request is, or nothing while they are not asking. */
export function askOf(i: number, t: number): Ask | undefined {
  const move = (where: Where, from: number, ms = HOP): Ask => ({ where, k: ease((t - from) / ms) });
  if (t < EXPIRE) {
    const s = t - CALM[i];
    if (s < 0 || s >= 2 * HOP) return undefined;
    return s < HOP ? move('to-cache', CALM[i]) : move('home', CALM[i] + HOP);
  }
  if (t < RUSH) return undefined;
  const at = (t < FIX ? RUSH : FIX) + HURRY[i];
  if (t < at) return undefined;
  if (t < at + HOP) return move('to-cache', at);
  if (t < FIX) {
    const go = at + HOP + LOOK;
    if (t < go) return { where: 'at-cache', k: 1 };
    if (t < go + HOP) return move('to-db', go);
    return { where: ORDER[i] < SLOTS ? 'in-db' : 'queued', k: 1 };
  }
  if (i === 0) {
    if (t >= LEAVES && t < LEAVES + HOP) return move('to-db', LEAVES);
    if (t >= LEAVES + HOP && t < BACK) return { where: 'in-db', k: 1 };
    if (t >= BACK && t < REFILLED) return move('from-db', BACK);
  }
  if (t < handedOut(i)) return { where: 'at-cache', k: 1 };
  return t < handedOut(i) + HOP ? move('home', handedOut(i)) : undefined;
}

export const hasPage = (i: number, t: number): boolean => (t < RUSH ? t >= CALM[i] + 2 * HOP : t >= FIX && t >= handedOut(i) + HOP);
export const place = (i: number): number => ORDER[i];

export interface Now {
  /** How much of the copy's life is left, 0 to 1; 0 means the cache is empty. */
  copy: number;
  /** How far each query running in the database has got. */
  building: number[];
  /** Times the database has been asked in this step. */
  asked: number;
  served: number;
}
export function now(t: number): Now {
  const copy = t < RUSH ? clamp(1 - t / RUNS_OUT) : t >= REFILLED ? 1 : 0;
  const building: number[] = [];
  let asked = 0;
  let served = 0;
  for (let i = 0; i < PEOPLE; i++) {
    if (hasPage(i, t)) served++;
    if (t >= RUSH && t < FIX) {
      const since = t - (RUSH + HURRY[i] + 2 * HOP + LOOK);
      if (since < 0) continue;
      asked++;
      // Overloaded: it creeps along and does not finish.
      if (ORDER[i] < SLOTS) building[ORDER[i]] = 0.3 * (1 - Math.exp(-since / 2600));
    }
  }
  if (t >= LEAVES + HOP) {
    asked = 1;
    building[0] = clamp((t - LEAVES - HOP) / BUILD);
  }
  return { copy, building, asked, served };
}
