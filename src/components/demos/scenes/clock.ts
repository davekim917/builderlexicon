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

/** Something that travels from one place on stage to another. */
export interface Move<P extends string> {
  from: P;
  to: P;
  at: number;
  ms?: number;
  tone?: 'ink' | 'bad' | 'ok';
  /** A finished page rather than a request. */
  page?: boolean;
  /** Written beside it. */
  tag?: string;
  /** Gets this far along the way and vanishes: a message that never arrives. */
  lost?: number;
}
export const HOP = 650;
export const arrives = (m: { at: number; ms?: number }): number => m.at + (m.ms ?? HOP);

/** What is on its way right now, with how far it has got. */
export function moving<P extends string>(moves: readonly Move<P>[], t: number): { m: Move<P>; k: number; fade: number }[] {
  return moves
    .filter((m) => t >= m.at && t < arrives(m))
    .map((m) => {
      const k = ease((t - m.at) / (m.ms ?? HOP));
      const fade = m.lost === undefined ? 1 : clamp((m.lost - k * m.lost) / 0.12);
      return { m, k: m.lost === undefined ? k : k * m.lost, fade };
    });
}
