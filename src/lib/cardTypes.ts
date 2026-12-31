/** The card payload, shared by the Worker that builds it and the browser that draws it. */
export interface CardState {
  /** e.g. "Naive LEFT JOIN" */
  n: string;
  /** The number or verdict in this state, e.g. "$360" */
  v: string;
  /** 'bad' went wrong, 'ok' holds, '' neither */
  t: 'bad' | 'ok' | '';
  /** SVG inner markup for viewBox 0 0 240 132 */
  f: string;
}
export interface CardData {
  /** What the two results measure */
  m: string;
  /** Something a person says when they hit this */
  say: string;
  s: CardState[];
  /** Top and height of the part the drawings use, when a phone can crop the rest */
  box?: [number, number];
}

/** Longest list one /api/cards.json call answers. */
export const CARDS_MAX = 40;
