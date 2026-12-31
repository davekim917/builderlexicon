/** What a term's card shows besides its name and one-liner. Built in the Worker; the browser loads it per card. */
import { CARD_PHRASES } from '../data/cardPhrases';
import type { LexiconTerm } from '../data/types';
import type { CardData } from './cardTypes';
import { entry } from './figures';

const RECT = /<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)" class="(b|g)"\/>/g;
/** Large solid areas of red or green become a tint, so a page of failures does not shout. Small marks stay solid. */
function soften(fig: string): string {
  const at = [...fig.matchAll(RECT)].map((m) => ({ x: +m[1], y: +m[2], w: +m[3], h: +m[4], c: m[5] }));
  const area = at.reduce((n, r) => n + r.w * r.h, 0);
  if (area <= 2500 && !at.some((r) => r.w * r.h >= 700)) return fig;
  return fig.replace(/(<rect [^>]*class=")(b|g)("\/>)/g, '$1$2t$3').replace(/<text x="([-\d.]+)" y="([-\d.]+)" class="tr/g, (all, x, y) => {
    const r = at.find((q) => +x >= q.x && +x <= q.x + q.w && +y >= q.y && +y <= q.y + q.h);
    return r ? all.replace('class="tr', `class="t${r.c}`) : all;
  });
}

/** The vertical band the drawings use, so a flat one does not hold empty space. */
function band(figs: readonly string[]): [number, number] {
  let top = 132;
  let bottom = 0;
  const mark = (a: number, b: number) => {
    top = Math.min(top, a);
    bottom = Math.max(bottom, b);
  };
  for (const f of figs) {
    for (const m of f.matchAll(/<rect x="[-\d.]+" y="([-\d.]+)" width="[\d.]+" height="([\d.]+)"/g)) mark(+m[1], +m[1] + +m[2]);
    for (const m of f.matchAll(/<circle cx="[-\d.]+" cy="([-\d.]+)" r="([\d.]+)"/g)) mark(+m[1] - +m[2], +m[1] + +m[2]);
    for (const m of f.matchAll(/<text x="[-\d.]+" y="([-\d.]+)" class="([^"]*)"/g)) mark(+m[1] - (m[2].includes('big') ? 15 : 10), +m[1] + 3);
    for (const m of f.matchAll(/ d="([^"]+)"/g)) if (!/[a-z]/.test(m[1])) for (const p of m[1].matchAll(/[MLC ]?(-?[\d.]+) (-?[\d.]+)/g)) mark(+p[2], +p[2]);
  }
  if (bottom <= top) return [0, 132];
  const y = Math.max(-2, Math.floor(top) - 2);
  return [y, Math.min(134, Math.ceil(bottom) + 2) - y];
}

const plain = (s: string) => s.replace(/\s*—\s*/g, ', ');
const cache = new Map<string, CardData>();

export function cardData(t: LexiconTerm): CardData {
  const hit = cache.get(t.slug);
  if (hit) return hit;
  const e = entry(t.demoConfig);
  const card: CardData = {
    m: plain(e.metric),
    say: CARD_PHRASES[t.slug] ?? '',
    s: e.states.map((s) => ({ n: plain(s.name), v: plain(s.value), t: s.tone === 'none' ? '' : s.tone, f: plain(soften(s.fig.replaceAll('Flagged for re…', 'Flagged'))) })),
  };
  card.box = band(card.s.map((x) => x.f));
  cache.set(t.slug, card);
  return card;
}
