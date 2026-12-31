import { DemoRenderer } from '../../components/demos/DemoRenderer';
import { Inline } from '../../components/Inline';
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

/** One term, top to bottom: what it is, watch it happen, what to do about it. */
export function TermDetail({ term, rule, avoid, prompt }: { term: TermRecord; rule: string; avoid: string; prompt: string }) {
  return (
    <article className="term">
      <header className="term-hd">
        <h1>{plainText(term.term)}</h1>
        <p className="term-def">
          <Inline text={term.definition} />
        </p>
        {term.aka.length > 0 && <p className="term-aka">Also called {term.aka.join(', ')}.</p>}
        <div className="term-act">
          <SaveButton slug={term.slug} term={term.term} />
          <CopyButton text={prompt} label="Copy for your agent" className="btn btn-line" ariaLabel={`Copy a prompt for ${term.term}`} />
        </div>
      </header>
      <DemoRenderer config={term.demoConfig} />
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
        <section aria-labelledby="origin" className="lineage-section">
          <h2 id="origin">Where it comes from</h2>
          <p>{undash(term.originNote)}</p>
        </section>
      </div>
    </article>
  );
}
