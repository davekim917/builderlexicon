import { DemoRenderer } from '../../components/demos/DemoRenderer';
import { SCENES } from '../../components/demos/scenes';
import { Inline } from '../../components/Inline';
import { SHORT_NAMES } from '../../data/shortNames';
import { SOURCES } from '../../data/sources';
import type { TermRecord } from '../../data/types';
import { plainText, undash } from '../../lib/prose';
import { CopyButton, SaveButton } from './ui';

function Points({ id, title, items }: { id: string; title: string; items: readonly string[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul>
        {items.map((v) => (
          <li key={v}>
            <Inline text={v} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One term, top to bottom: one line on what it is, watch it happen, the full meaning, what to do about it. */
export function TermDetail({ term, rule, avoid, prompt }: { term: TermRecord; rule: string; avoid: string; prompt: string }) {
  const Scene = SCENES[term.slug];
  const full = plainText(term.term);
  const name = SHORT_NAMES[term.slug] ?? full;
  const aka = (name === full ? term.aka : [full, ...term.aka]).filter((a) => a.toLowerCase() !== name.toLowerCase());
  const sources = SOURCES[term.slug];
  return (
    <article className="term">
      <header className="term-hd">
        <h1>{name}</h1>
        <p className="term-def">
          <Inline text={term.short} />
        </p>
        <div className="term-act">
          <SaveButton slug={term.slug} term={term.term} />
          <CopyButton text={prompt} label="Copy for your agent" className="btn btn-line" ariaLabel={`Copy a prompt for ${term.term}`} />
        </div>
      </header>
      {Scene ? <Scene /> : <DemoRenderer config={term.demoConfig} />}
      <section className="term-more" aria-labelledby="meaning">
        <h2 id="meaning">What it means</h2>
        <p>
          <Inline text={term.definition} />
        </p>
        {aka.length > 0 && <p className="term-aka">Also called {aka.join(', ')}.</p>}
      </section>
      <div className="term-cols">
        <Points id="do" title="What to do" items={term.implementationNotes} />
        <Points id="wrong" title="What agents get wrong" items={term.antiPatterns} />
        <Points id="values" title="Typical values" items={term.typicalValues} />
        <section aria-labelledby="agent">
          <h2 id="agent">The short version for your agent</h2>
          <p>
            <b>Do:</b> <Inline text={rule} />
          </p>
          <p>
            <b>Avoid:</b> <Inline text={avoid} />
          </p>
        </section>
        {sources ? (
          <section aria-labelledby="sources" className="sources">
            <h2 id="sources">Read more</h2>
            <ul>
              {sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url}>{s.title}</a>
                  <span>
                    {s.by}
                    {s.year ? `, ${s.year}` : ''}
                  </span>
                  <p>{s.about}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section aria-labelledby="origin" className="lineage-section">
            <h2 id="origin">Where it comes from</h2>
            <p>{undash(term.originNote)}</p>
          </section>
        )}
      </div>
    </article>
  );
}
