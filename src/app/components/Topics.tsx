import { useEffect, useRef } from 'react';
import { domainsByDiscipline } from '../../data/domains';
import type { DomainSlug } from '../../data/types';
import { SHORT_NAMES } from '../../data/shortNames';
import { useScrollLock } from '../hooks';
import type { CompactEntry } from '../catalog';

const GROUPS = domainsByDiscipline();

export interface TopicsProps {
  current?: DomainSlug | 'all';
  /** On a term's page: every term in its topic, and which one this is. */
  siblings?: readonly CompactEntry[];
  slug?: string;
}

/**
 * Every topic, grouped by discipline: a column beside the page on wide screens, a panel behind the header's "Topics"
 * button on phones. On a term's page the term's own topic is unfolded.
 */
export function Topics({ current, siblings, slug, open, onClose }: TopicsProps & { open: boolean; onClose: () => void }) {
  const rail = useRef<HTMLElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  useScrollLock(open);

  // Bring the current entry into the column without moving the page.
  useEffect(() => {
    const el = rail.current;
    const link = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !link || el.scrollHeight <= el.clientHeight) return;
    const top = link.getBoundingClientRect().top - el.getBoundingClientRect().top;
    if (top > el.clientHeight * 0.7) el.scrollTop += top - el.clientHeight * 0.4;
  }, [slug, current]);

  useEffect(() => {
    if (!open) return;
    closer.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    // Past this width the panel is a column with no close button, so an open one would leave the page locked.
    const wide = typeof window.matchMedia === 'function' ? window.matchMedia('(min-width: 860px)') : undefined;
    const onWide = () => wide?.matches && onClose();
    window.addEventListener('keydown', onKey);
    wide?.addEventListener('change', onWide);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide?.removeEventListener('change', onWide);
    };
  }, [open, onClose]);

  return (
      <nav ref={rail} id="topics" className="topics" aria-label="Topics" data-open={open}>
        <button ref={closer} type="button" className="topics-close" onClick={onClose}>
          Topics <span>Close</span>
        </button>
        <a href="/#terms" aria-current={current === 'all' ? 'page' : undefined} onClick={onClose}>
          All terms
        </a>
        {GROUPS.map((g) => (
          <section key={g.discipline.id} aria-labelledby={`g-${g.discipline.id}`}>
            <h2 id={`g-${g.discipline.id}`}>{g.discipline.label}</h2>
            <ul>
              {g.domains.map((d) => (
                <li key={d.id}>
                  <a href={`/domains/${d.id}`} title={d.name} aria-current={current === d.id ? (slug ? 'true' : 'page') : undefined}>
                    {d.shortName}
                  </a>
                  {slug && current === d.id && siblings && (
                    <ul className="kin">
                      {siblings.map((e) => (
                        <li key={e.s}>
                          <a href={`/terms/${e.s}`} aria-current={e.s === slug ? 'page' : undefined}>
                            {SHORT_NAMES[e.s] ?? e.t}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
  );
}
