import { useEffect, useRef, useState } from 'react';
import type { CardData } from '../../lib/cardTypes';
import { requestCard, useCard } from '../cardStore';
import type { CompactEntry } from '../catalog';
import { SaveButton } from './ui';

const BOX = 132;

function Results({ card, on, pick }: { card: CardData; on: number; pick: (i: number) => void }) {
  const moves = card.s.length > 1 && card.s[0].f !== card.s[1].f;
  return (
    <div className="spec">
      <p className="spec-m">{card.m}</p>
      {card.s.map((s, i) =>
        moves ? (
          <button key={i} type="button" data-tone={s.t || undefined} aria-pressed={on === i} onClick={() => pick(i)}>
            <i aria-hidden="true" />
            <span>{s.n}</span>
            <b>{s.v}</b>
          </button>
        ) : (
          <p key={i} data-tone={s.t || undefined}>
            <span>{s.n}</span>
            <b>{s.v}</b>
          </p>
        ),
      )}
    </div>
  );
}

/**
 * One term: its name, something a person says when they hit it, a drawing of it going wrong, and the wrong and fixed
 * results. Pointing at the card shows the fix. The drawing loads when the card comes near the screen.
 */
export function TermCard({ entry, said }: { entry: CompactEntry; said?: string }) {
  const ref = useRef<HTMLElement>(null);
  const card = useCard(entry.s);
  const [picked, setPicked] = useState(0);
  const [over, setOver] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (card || !el) return;
    if (typeof IntersectionObserver === 'undefined') {
      requestCard(entry.s);
      return;
    }
    const near = new IntersectionObserver(([e]) => e.isIntersecting && requestCard(entry.s), { rootMargin: '700px' });
    near.observe(el);
    return () => near.disconnect();
  }, [card, entry.s]);

  const data = card && card !== 'failed' ? card : undefined;
  const on = over && picked === 0 && data && data.s.length > 1 ? 1 : picked;
  const phrase = said ?? data?.say;
  return (
    <article
      ref={ref}
      className="card"
      data-slug={entry.s}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(true)}
      onPointerLeave={() => {
        setOver(false);
        setPicked(0);
      }}
    >
      <div className="card-hd">
        <h3>
          <a href={`/terms/${entry.s}`} data-card-link>
            {entry.t}
          </a>
        </h3>
        <p className="card-say">{phrase ? `“${phrase}”` : '\u00a0'}</p>
      </div>
      <SaveButton slug={entry.s} term={entry.t} compact />
      <div className="figs" data-state={card === 'failed' ? 'failed' : data ? 'ready' : 'loading'}>
        {data ? <Figure card={data} on={on} /> : card === 'failed' ? <p>The drawing did not load. The term page has the full demo.</p> : null}
      </div>
      <p className="card-short">{entry.sh}</p>
      {data ? (
        <Results
          card={data}
          on={on}
          pick={(i) => {
            setOver(false);
            setPicked(i);
          }}
        />
      ) : (
        <div className="spec" aria-hidden="true" />
      )}
    </article>
  );
}

/** Both drawings share one crop, so switching never moves the page and a flat drawing takes only the height it needs. */
function Figure({ card, on }: { card: CardData; on: number }) {
  const s = card.s[Math.min(on, card.s.length - 1)];
  const [y, h] = card.box ?? [0, BOX];
  return <svg className="d" viewBox={`0 ${y} 240 ${h}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: s.f }} />;
}
