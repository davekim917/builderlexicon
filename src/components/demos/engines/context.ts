/** Slider semantics for the `token-context-meter` archetype (ids enforced in src/data/schema.ts). */
import type { ContextSegmentKind } from '../../../data/types';

export const CONTEXT_SLIDERS = ['noiseKeptPct', 'historyKeptPct', 'retrievalKeptPct', 'outputReserve'] as const;
export type ContextSliderId = (typeof CONTEXT_SLIDERS)[number];

export interface Segment {
  label: string;
  tokens: number;
  kind: ContextSegmentKind;
}

/** Apply slider values to a preset's segments (percent sliders scale a kind; outputReserve sets output tokens). */
export function applyContextSliders(segments: readonly Segment[], v: Readonly<Record<string, number>>): Segment[] {
  const scale: Partial<Record<ContextSegmentKind, number>> = {
    noise: v.noiseKeptPct,
    history: v.historyKeptPct,
    retrieval: v.retrievalKeptPct,
  };
  return segments.map((s) => {
    if (s.kind === 'output' && v.outputReserve !== undefined) return { ...s, tokens: Math.round(v.outputReserve) };
    const k = scale[s.kind];
    return k === undefined ? { ...s } : { ...s, tokens: Math.round((s.tokens * k) / 100) };
  });
}

export function contextStats(segments: readonly Segment[], maxTokens: number) {
  const total = segments.reduce((a, s) => a + s.tokens, 0);
  const noise = segments.filter((s) => s.kind === 'noise').reduce((a, s) => a + s.tokens, 0);
  return {
    total,
    fillPct: (100 * total) / maxTokens,
    overflow: total > maxTokens,
    signalPct: total ? (100 * (total - noise)) / total : 100,
  };
}
