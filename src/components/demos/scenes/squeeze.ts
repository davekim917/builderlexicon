import { clamp, ease, type Step } from './clock';

export const JOBS = 5;
export const ROOM = 10;
export const STEPS: readonly Step[] = [
  { label: 'Normal', at: 0, say: 'An AI agent works down your list of five jobs. Everything it reads and does goes into its memory, which has limited room.' },
  { label: 'Memory is full', at: 7000, say: 'After three jobs the memory is full. To keep going, it squeezes everything so far into one short note.', point: 'That is context compaction.' },
  { label: 'It forgets', at: 12600, say: 'The note forgot to say which jobs were done. So the agent starts again from job one, and does all three twice.' },
  { label: 'The fix', at: 19600, say: 'Keep the list of finished jobs in a file, outside the memory. After the squeeze it reads the file, and goes straight on with job four.' },
];
export const END = 29000;
const [, FULL, FORGETS, FIX] = STEPS.map((s) => s.at);

const JOB = 1700;
/** Blocks each finished job leaves in memory. */
export const PER = 3;

export interface Now {
  /** What the agent believes about each job. */
  ticks: boolean[];
  /** The job it is working on. */
  on: number | undefined;
  /** Blocks in memory, before or after the squeeze. */
  blocks: number;
  /** How far the squeeze has gone, from 0 to 1. */
  squeezed: number;
  twice: number;
  /** Jobs written in the file. */
  file: number | undefined;
  /** It is reading the file. */
  reads: boolean;
}
export function now(t: number): Now {
  const first = (n: number, k = JOBS) => Array.from({ length: k }, (_, i) => i < n);
  if (t < FULL) {
    const k = clamp((t - 700) / (JOB * 3)) * 3;
    const n = Math.floor(k);
    return { ticks: first(n), on: n < 3 ? n : undefined, blocks: 1 + Math.floor(k * PER), squeezed: 0, twice: 0, file: undefined, reads: false };
  }
  if (t < FORGETS) {
    const squeezed = ease((t - FULL - 1600) / 1600);
    return { ticks: first(3), on: undefined, blocks: squeezed < 1 ? ROOM : 1, squeezed, twice: 0, file: undefined, reads: false };
  }
  if (t < FIX) {
    const k = clamp((t - FORGETS - 1100) / (JOB * 3)) * 3;
    const n = Math.floor(k);
    return { ticks: first(n), on: t < FORGETS + 1100 ? undefined : Math.min(n, 2), blocks: 1 + Math.floor(k * PER * 0.9), squeezed: 1, twice: n, file: undefined, reads: false };
  }
  const s = t - FIX;
  const squeezed = ease((s - 1800) / 1400);
  const k = clamp((s - 5000) / (JOB * 2)) * 2;
  const n = Math.floor(k);
  return {
    ticks: first(s < 3200 ? 3 : s < 4600 ? 0 : 3 + n),
    on: s >= 5000 && n < 2 ? 3 + n : undefined,
    blocks: s < 3200 ? ROOM : 1 + Math.floor(k * PER),
    squeezed: s < 1800 ? 0 : squeezed,
    twice: 0,
    file: 3 + n,
    reads: s >= 3400 && s < 4800,
  };
}
