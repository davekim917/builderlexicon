import { clamp, ease, type Step } from './clock';

export const STATIONS = ['Write', 'Review', 'Test', 'Release'] as const;
export const STEPS: readonly Step[] = [
  { label: 'Normal', at: 0, say: 'A change moves from left to right: write it, review it, test it, release it. One last check stands before the release.' },
  { label: 'Found late', at: 6000, say: 'This change has a mistake in it from the very start. Nobody notices until the check at the far end stops it.' },
  { label: 'Start over', at: 11200, say: 'Now it goes all the way back. The code is rewritten, reviewed again and tested again.' },
  { label: 'Shift left', at: 18200, say: 'Move the check to the left, right after the writing. The same mistake is caught before anyone else spends time on it.', point: 'That is what “shift left” means.' },
];
export const END = 28000;
const [, LATE, BACK, LEFT] = STEPS.map((s) => s.at);

/** Where the change is over time, as [time, station]; it glides between them. 2.5 is the check at the far end, 0.5 the check moved left. */
const PATH: readonly (readonly [number, number])[][] = [
  [[700, 0], [1400, 1], [1900, 1], [2600, 2], [3100, 2], [3900, 3]],
  [[LATE + 700, 0], [LATE + 1500, 1], [LATE + 2000, 1], [LATE + 2800, 2], [LATE + 3300, 2], [LATE + 3700, 2.3]],
  [[BACK + 400, 2.3], [BACK + 1700, 0], [BACK + 2400, 0], [BACK + 3100, 1], [BACK + 3500, 1], [BACK + 4200, 2], [BACK + 4600, 2], [BACK + 5400, 3]],
  [[LEFT + 2700, 0], [LEFT + 3100, 0.3], [LEFT + 4000, 0.3], [LEFT + 4400, 0], [LEFT + 5100, 0], [LEFT + 5800, 1], [LEFT + 6100, 1], [LEFT + 6800, 2], [LEFT + 7100, 2], [LEFT + 7800, 3]],
];

export interface Now {
  /** Position of the change along the stations. */
  x: number;
  /** It still has the mistake in it. */
  wrong: boolean;
  /** Position of the check. */
  check: number;
  /** The check has just stopped it. */
  stopped: boolean;
  /** Steps of work done a second time. */
  redone: number;
  released: boolean;
}
export function now(t: number): Now {
  const leg = t < LATE ? 0 : t < BACK ? 1 : t < LEFT ? 2 : 3;
  const p = PATH[leg];
  let x = p[0][1];
  for (let i = 1; i < p.length; i++) if (t >= p[i - 1][0]) x = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * ease((t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
  const at = (i: number) => p[i][0];
  const redo = leg === 2 ? [2, 4, 6].filter((i) => t >= at(i)).length : leg === 3 && t >= at(4) ? 1 : 0;
  return {
    x,
    wrong: leg === 1 || (leg === 2 && t < at(2)) || (leg === 3 && t < at(4)),
    check: leg < 3 ? 2.5 : 2.5 - 2 * ease(clamp((t - LEFT - 500) / 1500)),
    stopped: (leg === 1 && t >= at(5)) || (leg === 2 && t < at(0)) || (leg === 3 && t >= at(1) && t < at(2)),
    redone: redo,
    released: leg !== 1 && t >= at(p.length - 1),
  };
}
