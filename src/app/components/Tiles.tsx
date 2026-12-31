import { useState } from 'react';
import { domainsByDiscipline } from '../../data/domains';
import { SHORT_NAMES } from '../../data/shortNames';
import { TERM_TILES, TOPIC_TILES, sentence } from '../../lib/tiles';
import { ENTRIES, type CompactEntry } from '../catalog';
import { SaveButton } from './ui';

const Drawing = ({ svg }: { svg: string }) => <svg className="tile-art" viewBox="0 0 96 96" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;

const COUNTS = new Map<string, number>();
for (const e of ENTRIES) COUNTS.set(e.d, (COUNTS.get(e.d) ?? 0) + 1);

const GROUPS = domainsByDiscipline();

/** The 25 topics under their five headings, a drawing for each. */
export function TopicTiles() {
  return (
    <div className="topic-groups">
      {GROUPS.map((g) => (
        <section key={g.discipline.id} aria-labelledby={`h-${g.discipline.id}`}>
          <h3 id={`h-${g.discipline.id}`}>{g.discipline.label}</h3>
          <ul className="topic-tiles">
            {g.domains.map((d) => (
              <li key={d.id}>
                <a href={`/domains/${d.id}`}>
                  <Drawing svg={TOPIC_TILES[d.id]} />
                  <b>
                    {d.shortName}
                    <span>{COUNTS.get(d.id)} terms</span>
                  </b>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Every term in a topic: a small drawing, the name, and what a person says when they hit it. */
export function TermTiles({ entries, says }: { entries: readonly CompactEntry[]; says: Readonly<Record<string, string>> }) {
  return (
    <ul className="tiles">
      {entries.map((e) => (
        <li key={e.s} data-slug={e.s}>
          <a href={`/terms/${e.s}`}>
            <Drawing svg={TERM_TILES[e.s]} />
            <b>{SHORT_NAMES[e.s] ?? e.t}</b>
            {says[e.s] && <span>{sentence(says[e.s])}</span>}
          </a>
          <SaveButton slug={e.s} term={e.t} compact />
        </li>
      ))}
    </ul>
  );
}

export const hasTiles = (entries: readonly CompactEntry[]) => entries.length > 0 && entries.every((e) => TERM_TILES[e.s]);

export const PAGE_SIZE = 60;

/** Names and one-liners, PAGE_SIZE at a time. Callers key it by the view so a new list starts at the top. */
export function TermRows({ entries, said }: { entries: readonly CompactEntry[]; said?: (e: CompactEntry) => string | undefined }) {
  const [shown, setShown] = useState(PAGE_SIZE);
  const list = entries.slice(0, shown);
  const left = entries.length - list.length;
  return (
    <>
      <ul className="rows">
        {list.map((e) => {
          const also = said?.(e);
          return (
            <li key={e.s} data-slug={e.s}>
              <a href={`/terms/${e.s}`}>
                <b>{e.t}</b>
                <span>
                  {also ? `Also called ${also}. ` : ''}
                  {e.sh}
                </span>
              </a>
              <SaveButton slug={e.s} term={e.t} compact />
            </li>
          );
        })}
      </ul>
      {left > 0 && (
        <button type="button" className="btn btn-line more" onClick={() => setShown((n) => n + PAGE_SIZE)}>
          Show {Math.min(PAGE_SIZE, left)} more
        </button>
      )}
    </>
  );
}
