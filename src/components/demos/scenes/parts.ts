import { clamp, ease, type Step } from './clock';

export const STEPS: readonly Step[] = [
  { label: 'Normal', at: 0, say: 'Your app is built from parts other people wrote, and those parts are built from smaller ones. Each build fetches them all.' },
  { label: 'One turns bad', at: 6000, say: 'A thief breaks into the account behind one tiny part. They put out a new version with a trap in it.' },
  { label: 'You build', at: 11000, say: 'Your next build fetches the newest of everything, so the trap comes too. Now it runs inside your app and sends out your passwords.', point: 'That is a supply chain attack.' },
  { label: 'The fix', at: 18000, say: 'Keep a list of the exact version you checked for every part, and build only from that list. The new version doesn’t match, so it stays out.', point: 'That list is called a lockfile.' },
];
export const END = 26500;
const [, TURNS, BUILD, FIX] = STEPS.map((s) => s.at);

/** Small parts on the right, and the bigger part each belongs to. The third one is the one that is taken over. */
export const SMALL = [
  { into: 0, name: 'dates' },
  { into: 0, name: 'icons' },
  { into: 1, name: 'colors' },
  { into: 2, name: 'forms' },
] as const;
export const BIG = ['charts', 'logs', 'login'] as const;
export const BAD = 2;
export const SECRETS = 3;

export interface Now {
  /** Builds on their way, as how far along each is: 0 to 1 from small to big, 1 to 2 from big to the app. */
  flow: number | undefined;
  /** The taken-over part has its new version out. */
  out: boolean;
  /** Where the trap has got to. */
  trap: 'away' | 'part' | 'app';
  sent: number;
  /** The list of checked versions is in use. */
  list: boolean;
  /** The list has just turned the new version away. */
  refused: boolean;
  built: boolean;
}
export function now(t: number): Now {
  const go = (from: number) => {
    const k = (t - from) / 1100;
    return k < 0 || k >= 2.1 ? undefined : k < 1 ? ease(k) : 1 + ease(clamp(k - 1.05));
  };
  const start = t < TURNS ? 900 : t < BUILD ? Infinity : t < FIX ? BUILD + 700 : FIX + 2200;
  const since = t - start;
  const evil = t >= BUILD && t < FIX;
  return {
    flow: start === Infinity ? undefined : go(start),
    out: t >= TURNS + 2200,
    trap: !evil || since < 1100 ? 'away' : since < 2300 ? 'part' : 'app',
    sent: evil ? Math.round(SECRETS * clamp((since - 3000) / 1500)) : 0,
    list: t >= FIX + 900,
    refused: t >= FIX + 2700,
    built: start === Infinity || since >= 2300,
  };
}
