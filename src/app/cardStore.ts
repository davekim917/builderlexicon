/**
 * Card drawings and results, loaded per card. The first cards arrive with the page; the rest are asked for as they come
 * near the screen, batched into one GET /api/cards.json per frame.
 */
import { useSyncExternalStore } from 'react';
import { CARDS_MAX, type CardData } from '../lib/cardTypes';

const cache = new Map<string, CardData>();
const failed = new Set<string>();
const asked = new Set<string>();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let queue: string[] = [];

/**
 * Cards that arrived with the page. The Worker renders many pages from one copy of this module, so there each page
 * starts empty: a card left over from another page would not match what the browser draws first.
 */
export function seedCards(cards: Readonly<Record<string, CardData>> | undefined) {
  if (typeof window === 'undefined') cache.clear();
  for (const [slug, c] of Object.entries(cards ?? {})) if (!cache.has(slug)) cache.set(slug, c);
}

async function load(slugs: string[]) {
  try {
    const res = await fetch(`/api/cards.json?shape=1&s=${slugs.join(',')}`, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`GET /api/cards.json → ${res.status}`);
    const body = (await res.json()) as { cards: Record<string, CardData> };
    seedCards(body.cards);
    for (const s of slugs) if (!cache.has(s)) failed.add(s);
  } catch (e) {
    console.error('[builderlexicon] could not load card drawings', e);
    for (const s of slugs) failed.add(s);
  }
  emit();
}

/** Ask for a card's drawing. Safe to call repeatedly. */
export function requestCard(slug: string) {
  if (cache.has(slug) || asked.has(slug)) return;
  asked.add(slug);
  if (!queue.length) {
    requestAnimationFrame(() => {
      const all = queue;
      queue = [];
      for (let i = 0; i < all.length; i += CARDS_MAX) void load(all.slice(i, i + CARDS_MAX));
    });
  }
  queue.push(slug);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The card's data, 'failed', or undefined while it loads. */
export function useCard(slug: string): CardData | 'failed' | undefined {
  const read = () => cache.get(slug) ?? (failed.has(slug) ? 'failed' : undefined);
  return useSyncExternalStore(subscribe, read, read);
}
