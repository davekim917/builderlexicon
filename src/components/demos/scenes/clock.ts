/** A demo told as numbered steps on one clock. */
export interface Step {
  label: string;
  /** Milliseconds on the clock when the step starts. */
  at: number;
  /** What is happening, in words someone new to the idea would use. */
  say: string;
  /** The sentence that names the idea or the fix, shown in bold after `say`. */
  point?: string;
}

/** Index of the step the clock is in. */
export function stepAt(steps: readonly Step[], t: number): number {
  let i = 0;
  while (i + 1 < steps.length && t >= steps[i + 1].at) i++;
  return i;
}

/** Small seeded generator, so the server, the browser and the tests agree. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Slow at both ends, for things that travel. */
export const ease = (k: number) => {
  const c = clamp(k);
  return c * c * (3 - 2 * c);
};
