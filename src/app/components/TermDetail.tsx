import type { ReactNode } from 'react';
import { getTerm } from '../../data/terms';
import type { Term } from '../../data/types';
import { buildPrompt } from '../../lib/lexicon';
import { DEMOS } from '../../components/demos';
import { CopyButton, DomainPill, HeartButton, domainStyle } from './ui';

export function TermDetail({
  term,
  origin,
  hearted,
  onToggleHeart,
  variant,
  onRelated,
  closeButton,
  headingId,
}: {
  term: Term;
  origin: string;
  hearted: boolean;
  onToggleHeart: () => void;
  variant: 'drawer' | 'page';
  /** Drawer swaps related terms in place; the page uses plain links. */
  onRelated?: (slug: string) => void;
  closeButton?: ReactNode;
  headingId: string;
}) {
  const Demo = DEMOS[term.demoId];
  if (!Demo) throw new Error(`No demo registered for demoId "${term.demoId}" (${term.slug})`);
  const HeadingTag = variant === 'page' ? 'h1' : 'h2';
  return (
    <div className="term-detail" style={domainStyle(term.domain)} data-variant={variant}>
      <header className="detail-head">
        <div className="detail-head-row">
          <DomainPill domain={term.domain} />
          <div className="detail-actions">
            <HeartButton active={hearted} onToggle={onToggleHeart} label={term.term} />
            <CopyButton text={() => buildPrompt([term.slug], 'build', origin)} label="Copy prompt" className="btn btn-mini" ariaLabel={`Copy a prompt for ${term.term}`} />
            {closeButton}
          </div>
        </div>
        <HeadingTag id={headingId} className="detail-title">
          {term.term}
        </HeadingTag>
        {term.aka.length > 0 && (
          <p className="aka">
            Also called: <span>{term.aka.join(' · ')}</span>
          </p>
        )}
        <p className="detail-def">{term.definition}</p>
      </header>

      <section className="demo-stage" aria-label={`Live demo: ${term.demoLabel}`}>
        <div className="demo-stage-head">
          <span className="live-dot" aria-hidden="true" />
          <span className="mono small">SEE IT LIVE · {term.demoLabel}</span>
        </div>
        <p className="demo-frame muted small">{term.whatYouAreSeeing}</p>
        <Demo />
      </section>

      <div className="detail-cols">
        <section aria-labelledby={`${headingId}-tv`}>
          <h3 id={`${headingId}-tv`} className="section-title">
            Typical values
          </h3>
          <ul className="value-list">
            {term.typicalValues.map((v) => (
              <li key={v}>
                <Inline text={v} />
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby={`${headingId}-in`}>
          <h3 id={`${headingId}-in`} className="section-title">
            Implementation notes
          </h3>
          <ul className="value-list">
            {term.implementationNotes.map((v) => (
              <li key={v}>
                <Inline text={v} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="anti" aria-labelledby={`${headingId}-ap`}>
        <h3 id={`${headingId}-ap`} className="section-title">
          Common agent anti-patterns
        </h3>
        <ul>
          {term.antiPatterns.map((v) => (
            <li key={v}>
              <Inline text={v} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby={`${headingId}-rt`}>
        <h3 id={`${headingId}-rt`} className="section-title">
          Related terms
        </h3>
        <div className="chips">
          {term.relatedTerms.map((slug) => {
            const r = getTerm(slug)!;
            return (
              <a
                key={slug}
                href={`/terms/${slug}`}
                className="chip press"
                style={domainStyle(r.domain)}
                onClick={(e) => {
                  if (!onRelated || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  onRelated(slug);
                }}
              >
                <span className="dot" aria-hidden="true" />
                {r.term}
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/** Renders `backtick` spans as inline code; everything else as text. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => (p.startsWith('`') && p.endsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : <span key={i}>{p}</span>))}
    </>
  );
}
