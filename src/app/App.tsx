import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TERMS, getTerm, resolveSlug, termsInDomain } from '../data/terms';
import { getDomain, isDomainId } from '../data/domains';
import { getVoice } from '../data/voices';
import type { DomainSlug, LexiconTerm } from '../data/types';
import { clientSearch } from './search';
import { useHearts } from './hooks';
import { ConsultingBlock, Footer, Header } from './components/Chrome';
import { Hero } from './components/Hero';
import { FilterBar, TermGrid, type Filter, type VoiceFilter } from './components/Lexicon';
import { Sheet } from './components/Sheet';
import { TermDetail } from './components/TermDetail';
import { HeartTray } from './components/HeartTray';
import { CommandPalette } from './components/CommandPalette';
import { DomainPill, domainStyle } from './components/ui';

export type Route = { kind: 'home'; studio?: string } | { kind: 'term'; slug: string } | { kind: 'domain'; domain: DomainSlug };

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

const isTyping = (el: HTMLElement) => el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable;

/** ⌘K / Ctrl+K opens the quick-search palette (0ms) unless another modal owns the keyboard. */
function usePaletteHotkey(open: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        if (document.querySelector('[data-testid="command-palette"]')) return;
        e.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
}

export function App({ route, origin }: AppProps) {
  const heartsApi = useHearts();
  if (route.kind === 'term') return <TermPage slug={route.slug} origin={origin} heartsApi={heartsApi} />;
  if (route.kind === 'domain') return <Catalog origin={origin} heartsApi={heartsApi} domainPage={route.domain} />;
  return <Catalog origin={origin} initialStudio={route.studio} heartsApi={heartsApi} />;
}

function TermPage({ slug, origin, heartsApi }: { slug: string; origin: string; heartsApi: ReturnType<typeof useHearts> }) {
  const { hearts } = heartsApi;
  const [palette, setPalette] = useState(false);
  const openPalette = useCallback(() => setPalette(true), []);
  usePaletteHotkey(openPalette);
  const term = getTerm(slug);
  if (!term) throw new Error(`Unknown term ${slug}`);
  const d = getDomain(term.domain)!;
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" className="term-page wrap-narrow">
        <nav className="breadcrumb small" aria-label="Breadcrumb">
          <a href="/">Lexicon</a> <span aria-hidden="true">/</span>{' '}
          <a href={`/domains/${term.domain}`} aria-label={d.name}>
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
      <CommandPalette open={palette} onClose={() => setPalette(false)} onPick={(s) => window.location.assign(`/terms/${s}`)} />
    </>
  );
}

function DomainHero({ domain }: { domain: DomainSlug }) {
  const d = getDomain(domain)!;
  const count = termsInDomain(domain).length;
  return (
    <section className="domain-hero wrap" style={domainStyle(domain)} aria-labelledby="domain-title">
      <nav className="breadcrumb small" aria-label="Breadcrumb">
        <a href="/">Lexicon</a> <span aria-hidden="true">/</span> <span>{d.shortName}</span>
      </nav>
      <p className="eyebrow mono">
        DOMAIN · <span className="tabular">{count}</span> {count === 1 ? 'TERM' : 'TERMS'} · LIVE DEMOS
      </p>
      <h1 id="domain-title">
        <span className="dot" aria-hidden="true" />
        {d.name}
      </h1>
      <p className="hero-sub">{d.description}</p>
      <ul className="voice-list" aria-label="Canonical voices">
        {d.canonicalVoices.map((id) => {
          const v = getVoice(id)!;
          return (
            <li key={id}>
              <span className="mono voice-name">{v.practitioners}</span>
              <span className="small muted">{v.tradition}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Catalog({
  origin,
  initialStudio,
  heartsApi,
  domainPage,
}: {
  origin: string;
  initialStudio?: string;
  heartsApi: ReturnType<typeof useHearts>;
  domainPage?: DomainSlug;
}) {
  const { hearts } = heartsApi;
  const basePath = domainPage ? `/domains/${domainPage}` : '/';
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>(domainPage ?? 'all');
  const [voice, setVoice] = useState<VoiceFilter>('all');
  const [studio, setStudio] = useState<string | null>(initialStudio ?? null);
  const [palette, setPalette] = useState(false);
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
    if (!domainPage && d && isDomainId(d)) setFilter(d);
    if (initialStudio) window.history.replaceState({ studio: initialStudio }, '', `/terms/${initialStudio}`);
  }, [initialStudio, domainPage]);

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
  const closeStudio = useCallback(
    (viaKeyboard = false) => {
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
        window.history.replaceState(null, '', basePath);
      }
    },
    [basePath],
  );
  const closeStudioFromSheet = useCallback(() => closeStudio(false), [closeStudio]);

  const openPalette = useCallback(() => {
    if (studioOpen.current) closeStudio(true);
    setPalette(true);
  }, [closeStudio]);
  usePaletteHotkey(openPalette);

  // Back/forward keep the drawer in sync with the URL.
  useEffect(() => {
    const onPop = () => {
      const m = window.location.pathname.match(/^\/terms\/([^/]+)\/?$/);
      const slug = m ? resolveSlug(decodeURIComponent(m[1])) : undefined;
      setStudioInstant(false);
      if (slug) {
        studioEntry.current = 'push';
        setStudio(slug);
      } else {
        studioEntry.current = null;
        setStudio(null);
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Keyboard: "/" focuses the filter box; Esc clears or leaves it; arrows move between cards. All 0ms.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Another modal (Prompt Builder, palette) owns the keyboard while it is open.
      if (!studio && document.querySelector('[aria-modal="true"]')) return;
      const target = e.target as HTMLElement;
      if (e.key === '/' && !isTyping(target) && !e.metaKey && !e.ctrlKey && !e.altKey) {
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
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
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

  const visible = useMemo<LexiconTerm[]>(() => {
    const domain = filter !== 'all' && filter !== 'saved' ? filter : undefined;
    const voiceId = voice !== 'all' ? voice : undefined;
    let list = query.trim()
      ? clientSearch(query, { domain, voiceId }).map((h) => getTerm(h.slug)!)
      : TERMS.filter((t) => (!domain || t.domain === domain) && (!voiceId || t.voiceLineage.voiceId === voiceId));
    if (filter === 'saved') list = list.filter((t) => hearts.includes(t.slug));
    return list;
  }, [query, filter, voice, hearts]);

  const studioTerm = studio ? getTerm(studio) : undefined;
  // Keep rendering the last term while the drawer plays its exit transition.
  const lastStudioTerm = useRef(studioTerm);
  if (studioTerm) lastStudioTerm.current = studioTerm;
  const shownTerm = studioTerm ?? lastStudioTerm.current;
  const emptyMessage =
    filter === 'saved' && !hearts.length
      ? 'No saved terms yet — tap ♥ on any card to add it to your prompt.'
      : query.trim()
        ? `No terms match “${query}”. Try a symptom like “double count”, “late events” or “agent loops”.`
        : 'No live terms match these filters yet — more terms land in later batches.';

  return (
    <>
      <a href="#lexicon" className="skip-link">
        Skip to lexicon
      </a>
      <Header />
      <main id="main">
        {domainPage ? <DomainHero domain={domainPage} /> : <Hero origin={origin} hearts={hearts} />}
        <div id="lexicon" className="lexicon-anchor" />
        <FilterBar
          ref={searchRef}
          query={query}
          onQuery={setQuery}
          filter={filter}
          onFilter={setFilter}
          voice={voice}
          onVoice={setVoice}
          savedCount={hearts.length}
          resultCount={visible.length}
          isMac={isMac}
          onOpenPalette={openPalette}
          domainPage={domainPage}
        />
        <TermGrid
          key={`${query}|${filter}|${voice}`}
          terms={visible}
          grouped={!query.trim() && filter === 'all' && voice === 'all'}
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
      <CommandPalette open={palette} onClose={() => setPalette(false)} onPick={(s) => openStudio(s, undefined, true)} />
    </>
  );
}
