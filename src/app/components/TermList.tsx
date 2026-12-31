import { useState } from 'react';
import type { CompactEntry } from '../catalog';
import { TermCard } from './TermCard';

export const PAGE_SIZE = 36;

/** Cards, PAGE_SIZE at a time. Callers key it by the view so a new list starts at the top. */
export function TermList({ entries, said }: { entries: readonly CompactEntry[]; said?: (e: CompactEntry) => string | undefined }) {
  const [shown, setShown] = useState(PAGE_SIZE);
  const list = entries.slice(0, shown);
  const left = entries.length - list.length;
  return (
    <>
      <div className="grid">
        {list.map((e) => (
          <TermCard key={e.s} entry={e} said={said?.(e)} />
        ))}
      </div>
      {left > 0 && (
        <button type="button" className="btn btn-line more" onClick={() => setShown((n) => n + PAGE_SIZE)}>
          Show {Math.min(PAGE_SIZE, left)} more
        </button>
      )}
    </>
  );
}
