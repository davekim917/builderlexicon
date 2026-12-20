import type { ReactNode } from 'react';
import { getVoice } from '../../data/voices';
import type { Term } from '../../data/types';
import { formatPrompt } from '../../lib/promptCore';
import { getEntry } from '../catalog';
import { DemoRenderer } from '../../components/demos/DemoRenderer';
import { ARCHETYPE_LABELS } from '../../components/demos/labels';
import { CopyButton, DomainPill, HeartButton, domainStyle } from './ui';

function lineageLabel(primaryVoice: string, secondaryVoice?: string): string {
  if (!secondaryVoice) return primaryVoice;
  const extractNames = (tag: string) =>
    tag
      .split(' · ')[0]
      .split(' / ')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
  const primaryNames = new Set(extractNames(primaryVoice));
  if (extractNames(secondaryVoice).some((name) => primaryNames.has(name))) return primaryVoice;
  return `${primaryVoice} · ${secondaryVoice}`;
}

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
  const lineage = term.voiceLineage;
  const demoLabel = ARCHETYPE_LABELS[term.demoConfig.archetype];
  const HeadingTag = variant === 'page' ? 'h1' : 'h2';
  return (
    <div className="term-detail" style={domainStyle(term.domain)} data-variant={variant}>
      <header className="detail-head">
        <div className="detail-head-row">
          <DomainPill domain={term.domain} />
          <div className="detail-actions">
            <HeartButton active={hearted} onToggle={onToggleHeart} label={term.term} />
            <CopyButton text={() => formatPrompt([term], 'build', origin)} label="Copy prompt" className="btn btn-mini" ariaLabel={`Copy a prompt for ${term.term}`} />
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

      <section className="demo-stage" aria-label={`Live demo: ${demoLabel}`}>
        <div className="demo-stage-head">
          <span className="live-dot" aria-hidden="true" />
          <span className="mono small">{demoLabel}</span>
        </div>
        <DemoRenderer config={term.demoConfig} />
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

      <section className="lineage-section" aria-labelledby={`${headingId}-lin`}>
        <h3 id={`${headingId}-lin`} className="section-title">
          Lineage &amp; sources
        </h3>
        <p className="lineage mono" title={getVoice(lineage.voiceId)?.practitioners}>
          <span className="lineage-tag">Lineage</span> {lineageLabel(lineage.primaryVoice, lineage.secondaryVoice)}
        </p>
        <p className="lineage-note small muted">{lineage.traditionNote}</p>
        <p className="lineage-credit small muted">
          Cites practitioners and literature that shaped this concept; inclusion notes influence, not endorsement.
        </p>
      </section>

      {term.companionTerms.length > 0 && (
        <section aria-labelledby={`${headingId}-ct`}>
          <h3 id={`${headingId}-ct`} className="section-title">
            Pair with
          </h3>
          <div className="chips">
            {term.companionTerms.map((slug) => {
              const r = getEntry(slug);
              if (!r) {
                return (
                  <span key={slug} className="chip chip-planned mono" title="Coming in a later batch">
                    {slug}
                  </span>
                );
              }
              return (
                <a
                  key={slug}
                  href={`/terms/${slug}`}
                  className="chip press"
                  style={domainStyle(r.d)}
                  onClick={(e) => {
                    if (!onRelated || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                    e.preventDefault();
                    onRelated(slug);
                  }}
                >
                  <span className="dot" aria-hidden="true" />
                  {r.t}
                </a>
              );
            })}
          </div>
        </section>
      )}

      <section aria-labelledby={`${headingId}-rt`}>
        <h3 id={`${headingId}-rt`} className="section-title">
          Related terms
        </h3>
        <div className="chips">
          {term.relatedTerms.map((slug) => {
            const r = getEntry(slug);
            // Planned catalog term not authored yet (later batch): show the slug, no dead link.
            if (!r) {
              return (
                <span key={slug} className="chip chip-planned mono" title="Coming in a later batch">
                  {slug}
                </span>
              );
            }
            return (
              <a
                key={slug}
                href={`/terms/${slug}`}
                className="chip press"
                style={domainStyle(r.d)}
                onClick={(e) => {
                  if (!onRelated || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  onRelated(slug);
                }}
              >
                <span className="dot" aria-hidden="true" />
                {r.t}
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
