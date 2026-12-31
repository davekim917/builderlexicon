import { undash } from '../lib/prose';

/** Renders `backtick` spans as inline code; everything else as text. */
export function Inline({ text }: { text: string }) {
  const parts = undash(text).split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith('`') && p.endsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : <span key={i}>{p}</span>))}
    </>
  );
}
