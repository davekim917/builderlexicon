import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TERMS, getTerm, resolveSlug } from '../data/terms';
import { isDomainId } from '../data/domains';
import { searchTerms } from '../lib/lexicon';
import { useHearts } from './hooks';
import { ConsultingBlock, Footer, Header } from './components/Chrome';
import { Hero } from './components/Hero';
import { FilterBar, TermGrid, type Filter } from './components/Lexicon';
import { Sheet } from './components/Sheet';
import { TermDetail } from './components/TermDetail';
import { HeartTray } from './components/HeartTray';
import { DomainPill } from './components/ui';

export type Route = { kind: 'home'; studio?: string } | { kind: 'term'; slug: string };

export interface AppProps {
  route: Route;
  origin: string;
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button type="button" className="icon-btn press" aria-label="Close (Esc)" title="Close (Esc)" onClick={onClose}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </button>
  );
}

export function App({ route, origin }: AppProps) {
  const heartsApi = useHearts();
  const { hearts } = heartsApi;
  if (route.kind === 'term') {
    const term = getTerm(route.slug);
    if (!term) throw new Error(`Unknown term ${route.slug}`);
    return (
      <>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main" className="term-page wrap-narrow">
          <nav className="breadcrumb small" aria-label="Breadcrumb">
            <a href="/">Lexicon</a> <span aria-hidden="true">/</span> <a href={`/?domain=${term.domain}#lexicon`}>
              <DomainPill domain={term.domain} short />
            </a>
          </nav>
          <article className="card-surface">
            <TermDetail term={term} origin={origin} hearted={hearts.includes(term.slug)} onToggleHeart={() => heartsApi.toggle(term.slug)} variant="page" headingId="term-title" />
          </article>
          <ConsultingBlock term={term} />
        </main>
        <Footer origin={origin} />
        <HeartTray hearts={hearts} origin={origin} onRemove={heartsApi.remove} onClear={heartsApi.clear} />
      </>
    );
  }
  return <Home origin={origin} initialStudio={route.studio} heartsApi={heartsApi} />;
}

function Home({ origin, initialStudio, heartsApi }: { origin: string; initialStudio?: string; heartsApi: ReturnType<typeof useHearts> }) {
  const { hearts } = heartsApi;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [studio, setStudio] = useState<string | null>(initialStudio ?? null);
  /** Last open/close was keyboard-initiated → the drawer skips its animation. */
  const [studioInstant, setStudioInstant] = useState(false);
  const [isMac, setIsMac] = useState(true);
  const searchRef = useRef<HTMLInputElement>(null);
  /** How the drawer's URL entry was created, so closing restores the right history state. */
  const studioEntry = useRef<'push' | 'replace' | null>(initialStudio ? 'replace' : null);

  // Deep links: ?studio=<slug> (SSR-open) → canonical /terms/<slug> URL; ?domain=<id> → filter.
  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const params = new URLSearchParams(window.location.search);
    const d = params.get('domain');
    if (d && isDomainId(d)) setFilter(d);
    if (initialStudio) window.history.replaceState({ studio: initialStudio }, '', `/terms/${initialStudio}`);
  }, [initialStudio]);

  const openStudio = useCallback((slug: string, _trigger?: HTMLElement, viaKeyboard = false) => {
    setStudioInstant(viaKeyboard);
    setStudio((cur) => {
      if (cur) {
        window.history.replaceState({ studio: slug }, '', `/terms/${slug}`);
      } else {
        window.history.pushState({ studio: slug }, '', `/terms/${slug}`);
        studioEntry.current = 'push';
      }
      return slug;
    });
  }, []);

  const studioOpen = useRef(Boolean(initialStudio));
  studioOpen.current = Boolean(studio);
  const closeStudio = useCallback((viaKeyboard = false) => {
    // Idempotent: a second backdrop click during the exit transition must not touch history again.
    if (!studioOpen.current) return;
    studioOpen.current = false;
    setStudioInstant(viaKeyboard);
    setStudio(null);
    if (studioEntry.current === 'push') {
      studioEntry.current = null;
      window.history.back();
    } else {
      studioEntry.current = null;
      window.history.replaceState(null, '', '/');
    }
  }, []);

  const closeStudioFromSheet = useCallback(() => closeStudio(false), [closeStudio]);

  // Back/forward keep the drawer in sync with the URL.
  useEffect(() => {
    const onPop = () => {
      const m = window.location.pathname.match(/^\/terms\/([^/]+)\/?$/);
      const slug = m ? resolveSlug(decodeURIComponent(m[1])) : undefined;
      if (slug) {
        studioEntry.current = 'push';
        setStudioInstant(false);
        setStudio(slug);
      } else {
        studioEntry.current = null;
        setStudioInstant(false);
        setStudio(null);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Keyboard: ⌘K / Ctrl+K / "/" focus search; Esc closes drawer or clears search; arrows move between cards. All 0ms.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Another modal (Prompt Builder) owns the keyboard while it is open.
      if (!studio && document.querySelector('[aria-modal="true"]')) return;
      const target = e.target as HTMLElement;
      const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (studio) closeStudio(true);
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        if (studio) closeStudio(true);
        searchRef.current?.focus();
        return;
      }
      if (e.key === 'Escape') {
        // Open sheets handle their own Esc (0ms close); here Esc only clears or leaves search.
        if (studio || e.defaultPrevented) return;
        if (target === searchRef.current) {
          if (query) setQuery('');
          else searchRef.current?.blur();
        }
        return;
      }
      if (studio) return;
      const isArrow = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key);
      if (!isArrow) return;
      const links = Array.from(document.querySelectorAll<HTMLElement>('[data-card-link]'));
      if (!links.length) return;
      if (target === searchRef.current && e.key === 'ArrowDown') {
        e.preventDefault();
        links[0].focus();
        return;
      }
      const idx = links.indexOf(target);
      if (idx === -1) return;
      e.preventDefault();
      const next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? idx + 1 : idx - 1;
      if (next < 0) searchRef.current?.focus();
      else links[Math.min(next, links.length - 1)].focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [studio, query, closeStudio]);

  const visible = useMemo(() => {
    const domain = filter !== 'all' && filter !== 'saved' ? filter : undefined;
    let list = query.trim() ? searchTerms(query, { domain }).map((h) => h.term) : TERMS.filter((t) => !domain || t.domain === domain);
    if (filter === 'saved') list = list.filter((t) => hearts.includes(t.slug));
    return list;
  }, [query, filter, hearts]);

  const studioTerm = studio ? getTerm(studio) : undefined;
  // Keep rendering the last term while the drawer plays its exit transition.
  const lastStudioTerm = useRef(studioTerm);
  if (studioTerm) lastStudioTerm.current = studioTerm;
  const shownTerm = studioTerm ?? lastStudioTerm.current;
  const emptyMessage =
    filter === 'saved' && !hearts.length
      ? 'No saved terms yet — tap ♥ on any card to add it to your prompt.'
      : `No terms match “${query}”. Try a symptom like “double count”, “late events” or “agent loops”.`;

  return (
    <>
      <a href="#lexicon" className="skip-link">
        Skip to lexicon
      </a>
      <Header />
      <main id="main">
        <Hero origin={origin} hearts={hearts} />
        <div id="lexicon" className="lexicon-anchor" />
        <FilterBar
          ref={searchRef}
          query={query}
          onQuery={setQuery}
          filter={filter}
          onFilter={setFilter}
          savedCount={hearts.length}
          resultCount={visible.length}
          isMac={isMac}
        />
        <TermGrid
          terms={visible}
          grouped={!query.trim() && filter === 'all'}
          hearts={hearts}
          onToggleHeart={heartsApi.toggle}
          onOpen={openStudio}
          emptyMessage={emptyMessage}
        />
      </main>
      <Footer origin={origin} />
      <HeartTray hearts={hearts} origin={origin} onRemove={heartsApi.remove} onClear={heartsApi.clear} />
      <Sheet open={Boolean(studioTerm)} onClose={closeStudioFromSheet} labelledBy="studio-title" kind="studio" initiallyOpen={Boolean(initialStudio)} instant={studioInstant}>
        {shownTerm && (
          <div className="studio-scroll" key={shownTerm.slug}>
            <TermDetail
              term={shownTerm}
              origin={origin}
              hearted={hearts.includes(shownTerm.slug)}
              onToggleHeart={() => heartsApi.toggle(shownTerm.slug)}
              variant="drawer"
              onRelated={openStudio}
              closeButton={<CloseButton onClose={closeStudioFromSheet} />}
              headingId="studio-title"
            />
            <p className="studio-permalink small muted">
              Permalink:{' '}
              <a href={`/terms/${shownTerm.slug}`} className="mono">
                /terms/{shownTerm.slug}
              </a>
            </p>
          </div>
        )}
      </Sheet>
    </>
  );
}
