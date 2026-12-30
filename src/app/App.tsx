import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getDomain } from '../data/domains';
import type { DomainSlug, LexiconTerm, VoiceId } from '../data/types';
import { applyDomainChange, applyVoicePick, filterQuery, type VoiceChoice } from '../lib/voiceFilter';
import { ENTRIES, MATRIX, getEntry, type CompactEntry } from './catalog';
import { clientSearch } from './search';
import { useHearts } from './hooks';
import { cachedTerm, seedTerms, useFullTerm } from './termStore';
import { Footer, Header } from './components/Chrome';
import { Hero } from './components/Hero';
import { SearchBar, TermIndex, TopicIndex, type Filter, type VoiceFilter } from './components/Lexicon';
import { Sheet } from './components/Sheet';
import { TermDetail } from './components/TermDetail';
import { HeartTray } from './components/HeartTray';
import { CommandPalette } from './components/CommandPalette';
import { DomainPill, domainStyle } from './components/ui';

export type Route =
  | { kind: 'home'; studio?: string; domain?: DomainSlug; voice?: VoiceId }
  | { kind: 'term'; slug: string }
  | { kind: 'domain'; domain: DomainSlug; voice?: VoiceId };

export interface AppProps {
  route: Route;
  origin: string;
  /** Full records shipped with the page (/terms/:slug, ?studio=); every other term loads per slug. */
  seed?: LexiconTerm[];
}

const NOTICE_KEY = 'builderlexicon:filter-notice';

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

export function App({ route, origin, seed }: AppProps) {
  seedTerms(seed);
  const heartsApi = useHearts();
  if (route.kind === 'term') return <TermPage slug={route.slug} origin={origin} heartsApi={heartsApi} />;
  if (route.kind === 'domain') return <Catalog origin={origin} heartsApi={heartsApi} domainPage={route.domain} initialVoice={route.voice} />;
  return <Catalog origin={origin} initialStudio={route.studio} heartsApi={heartsApi} initialDomain={route.domain} initialVoice={route.voice} />;
}

function TermPage({ slug, origin, heartsApi }: { slug: string; origin: string; heartsApi: ReturnType<typeof useHearts> }) {
  const { hearts } = heartsApi;
  const [palette, setPalette] = useState(false);
  const openPalette = useCallback(() => setPalette(true), []);
  usePaletteHotkey(openPalette);
  const term = cachedTerm(slug);
  if (!term) throw new Error(`[builderlexicon] term page ${slug} rendered without its seeded record`);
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
      </main>
      <Footer origin={origin} />
      <HeartTray hearts={hearts} origin={origin} onRemove={heartsApi.remove} onClear={heartsApi.clear} />
      <CommandPalette open={palette} onClose={() => setPalette(false)} onPick={(s) => window.location.assign(`/terms/${s}`)} />
    </>
  );
}

function DomainHero({ domain }: { domain: DomainSlug }) {
  const d = getDomain(domain)!;
  return (
    <section className="domain-hero wrap" style={domainStyle(domain)} aria-labelledby="domain-title">
      <nav className="breadcrumb small" aria-label="Breadcrumb">
        <a href="/">Lexicon</a> <span aria-hidden="true">/</span> <span>{d.shortName}</span>
      </nav>
      <h1 id="domain-title">
        <span className="dot" aria-hidden="true" />
        {d.name}
      </h1>
      <p className="hero-sub">{d.description}</p>
    </section>
  );
}

function Catalog({
  origin,
  initialStudio,
  heartsApi,
  domainPage,
  initialDomain,
  initialVoice,
}: {
  origin: string;
  initialStudio?: string;
  heartsApi: ReturnType<typeof useHearts>;
  domainPage?: DomainSlug;
  /** Validated by the router from ?domain= / ?voice= (never a 0-result pair). */
  initialDomain?: DomainSlug;
  initialVoice?: VoiceId;
}) {
  const { hearts } = heartsApi;
  const basePath = domainPage ? `/domains/${domainPage}` : '/';
  const [query, setQuery] = useState('');
  const queryHydrated = useRef(false);
  const [filter, setFilter] = useState<Filter>(domainPage ?? initialDomain ?? 'all');
  const [voice, setVoice] = useState<VoiceFilter>(initialVoice ?? 'all');
  /** 1-line status after a filter rule changed something the user did not click directly. */
  const [notice, setNotice] = useState<string | null>(null);
  const [studio, setStudio] = useState<string | null>(initialStudio ?? null);
  const [palette, setPalette] = useState(false);
  /** Last open/close was keyboard-initiated → the drawer skips its animation. */
  const [studioInstant, setStudioInstant] = useState(false);
  const [isMac, setIsMac] = useState(true);
  const searchRef = useRef<HTMLInputElement>(null);
  /** How the drawer's URL entry was created, so closing restores the right history state. */
  const studioEntry = useRef<'push' | 'replace' | null>(initialStudio ? 'replace' : null);

  // Deep links: ?studio=<slug> (SSR-open) → canonical /terms/<slug> URL. ?domain= / ?voice= arrive
  // pre-validated in the SSR props, so the first client render already matches the server.
  // ?q= is read on mount (client-side) so SSR cache keys stay bounded and hydration never mismatches.
  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const urlQ = new URLSearchParams(window.location.search).get('q')?.trim() ?? '';
    if (urlQ) setQuery(urlQ);
    queryHydrated.current = true;
    if (initialStudio) window.history.replaceState({ studio: initialStudio }, '', `/terms/${initialStudio}`);
  }, [initialStudio]);

  /** Shareable URL for the current filters (?domain=&voice=&q=); the domain lives in the path on /domains/:slug. */
  const listUrl = (() => {
    const baseQs = filterQuery({ domain: filter, voice }, !domainPage);
    const trimmedQ = query.trim();
    if (!trimmedQ) return basePath + baseQs;
    const params = new URLSearchParams(baseQs.startsWith('?') ? baseQs.slice(1) : '');
    params.set('q', trimmedQ);
    return `${basePath}?${params.toString()}`;
  })();
  const listUrlRef = useRef(listUrl);
  listUrlRef.current = listUrl;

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
        window.history.replaceState(null, '', listUrlRef.current);
      }
    },
    [],
  );
  const closeStudioFromSheet = useCallback(() => closeStudio(false), [closeStudio]);

  // Keep ?domain=&voice=&q= in sync for shareable links (never while the drawer owns the URL). Runs on
  // load too, so dropped (invalid / 0-result) params leave the address bar; other params (utm…) stay.
  useEffect(() => {
    if (studioOpen.current || !queryHydrated.current) return;
    const current = new URLSearchParams(window.location.search);
    const next = new URLSearchParams();
    if (!domainPage && filter !== 'all' && filter !== 'saved') next.set('domain', filter);
    if (voice !== 'all') next.set('voice', voice);
    const trimmedQ = query.trim();
    if (trimmedQ) next.set('q', trimmedQ);
    for (const [k, v] of current) if (k !== 'domain' && k !== 'voice' && k !== 'q') next.append(k, v);
    const qs = next.toString();
    if (qs === current.toString()) return;
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, [filter, voice, query, domainPage]);

  // A voice picked from "Other domains" on a /domains/:slug page navigates home; show its status line here.
  useEffect(() => {
    try {
      const carried = window.sessionStorage.getItem(NOTICE_KEY);
      if (!carried) return;
      window.sessionStorage.removeItem(NOTICE_KEY);
      const { voice: v, notice: n } = JSON.parse(carried) as { voice: string; notice: string };
      if (v === initialVoice && !domainPage) setNotice(n);
    } catch (e) {
      console.error('[builderlexicon] could not read the carried filter notice', e);
    }
  }, [initialVoice, domainPage]);

  const changeDomain = useCallback(
    (f: Filter) => {
      setNotice(null);
      if (f === 'saved') {
        setFilter('saved');
        return;
      }
      const next = applyDomainChange(MATRIX, { domain: filter === 'saved' ? 'all' : filter, voice }, f);
      setFilter(next.domain);
      if (next.voiceReset) setVoice('all');
    },
    [filter, voice],
  );

  /** A topic picked deep in a long list starts the new list at its top. */
  const changeTopic = useCallback(
    (f: Filter) => {
      changeDomain(f);
      const top = document.getElementById('lexicon');
      if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView();
    },
    [changeDomain],
  );

  const changeVoice = useCallback(
    (v: VoiceChoice, switchesDomain: boolean) => {
      if (domainPage && switchesDomain) {
        // The domain lives in the path here: "switch to all domains" means the home catalog.
        const { notice: n } = applyVoicePick(MATRIX, { domain: domainPage, voice }, v);
        try {
          if (n) window.sessionStorage.setItem(NOTICE_KEY, JSON.stringify({ voice: v, notice: n }));
        } catch (e) {
          console.error('[builderlexicon] sessionStorage unavailable — the filter notice will not carry over', e);
        }
        window.location.assign(`/${filterQuery({ domain: 'all', voice: v })}`);
        return;
      }
      const cur = filter === 'saved' ? 'all' : filter;
      const next = applyVoicePick(MATRIX, { domain: cur, voice }, v);
      setVoice(next.voice);
      if (filter !== 'saved') setFilter(next.domain);
      setNotice(next.notice);
    },
    [filter, voice, domainPage],
  );

  const changeQuery = useCallback((q: string) => {
    setQuery(q);
    setNotice(null);
  }, []);

  const resetFilters = useCallback(() => {
    setQuery('');
    setVoice('all');
    if (!domainPage) setFilter('all');
    setNotice(null);
  }, [domainPage]);

  const openPalette = useCallback(() => {
    if (studioOpen.current) closeStudio(true);
    setPalette(true);
  }, [closeStudio]);
  usePaletteHotkey(openPalette);

  // Back/forward keep the drawer in sync with the URL.
  useEffect(() => {
    const onPop = () => {
      const m = window.location.pathname.match(/^\/terms\/([^/]+)\/?$/);
      const raw = m ? decodeURIComponent(m[1]) : undefined;
      const slug = raw && getEntry(raw) ? raw : undefined;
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

  const visible = useMemo<readonly CompactEntry[]>(() => {
    const domain = filter !== 'all' && filter !== 'saved' ? filter : undefined;
    const voiceId = voice !== 'all' ? voice : undefined;
    let list: readonly CompactEntry[];
    if (query.trim()) list = clientSearch(query, { domain, voiceId });
    else list = ENTRIES.filter((e) => (!domain || e.d === domain) && (!voiceId || e.v === voiceId));
    if (filter === 'saved') list = list.filter((e) => hearts.includes(e.s));
    return list;
  }, [query, filter, voice, hearts]);

  const studioState = useFullTerm(studio);
  // Keep rendering the last slug while the drawer plays its exit transition.
  const lastStudio = useRef(studio);
  if (studio) lastStudio.current = studio;
  const shownSlug = studio ?? lastStudio.current;
  const shownTerm = shownSlug ? (studioState.term ?? cachedTerm(shownSlug)) : undefined;
  const countVisible = Boolean(query.trim()) || voice !== 'all' || filter === 'saved';
  const activeFilters = Number(filter !== 'all' && !domainPage) + Number(voice !== 'all') + Number(Boolean(query.trim()));
  const topic = filter !== 'all' && filter !== 'saved' ? getDomain(filter) : undefined;
  const emptyMessage =
    filter === 'saved' && !hearts.length
      ? 'No saved terms yet — tap ♥ on any term to add it to your prompt.'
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
        {domainPage ? <DomainHero domain={domainPage} /> : <Hero origin={origin} hearts={hearts} onOpenTerm={openStudio} />}
        <div id="lexicon" className="browse-band">
          <div className="wrap browse">
          <TopicIndex filter={filter} onFilter={changeTopic} voice={voice} savedCount={hearts.length} domainPage={domainPage} />
          <section className="browse-main" aria-label="Terms">
            <SearchBar ref={searchRef} query={query} onQuery={changeQuery} voice={voice} onVoice={changeVoice} resultCount={visible.length} isMac={isMac} onOpenPalette={openPalette} />
            {!domainPage && (
              <header className="browse-head">
                <h2>{topic ? topic.name : filter === 'saved' ? 'Saved terms' : 'All terms'}</h2>
                {topic && <p>{topic.description}</p>}
              </header>
            )}
            {(countVisible || notice || activeFilters >= 2) && (
              <div className="result-bar" data-testid="result-bar">
                <p className="result-count small tabular" aria-live="polite">
                  {countVisible && (
                    <>
                      <strong>{visible.length}</strong> {visible.length === 1 ? 'term' : 'terms'}
                    </>
                  )}
                  {notice && (
                    <span className="result-notice">
                      {countVisible ? ' · ' : ''}
                      {notice}
                    </span>
                  )}
                </p>
                {activeFilters >= 2 && (
                  <button type="button" className="link-btn reset-filters press" onClick={resetFilters}>
                    Reset filters
                  </button>
                )}
              </div>
            )}
            <TermIndex
              key={`${query}|${filter}|${voice}`}
              entries={visible}
              hearts={hearts}
              onToggleHeart={heartsApi.toggle}
              onOpen={openStudio}
              emptyMessage={emptyMessage}
              ranked={Boolean(query.trim())}
              singleDomain={filter !== 'all' && filter !== 'saved' && !query.trim()}
            />
          </section>
          </div>
        </div>
      </main>
      <Footer origin={origin} />
      <HeartTray hearts={hearts} origin={origin} onRemove={heartsApi.remove} onClear={heartsApi.clear} />
      <Sheet open={Boolean(studio)} onClose={closeStudioFromSheet} labelledBy="studio-title" kind="studio" initiallyOpen={Boolean(initialStudio)} instant={studioInstant}>
        {shownSlug && !shownTerm && (
          <StudioPlaceholder slug={shownSlug} error={studio ? studioState.error : undefined} onRetry={studioState.retry} closeButton={<CloseButton onClose={closeStudioFromSheet} />} />
        )}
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

/** Drawer body while a term's full record loads (or failed to): the heading comes from the compact index. */
function StudioPlaceholder({ slug, error, onRetry, closeButton }: { slug: string; error?: string; onRetry: () => void; closeButton: React.ReactNode }) {
  const e = getEntry(slug);
  return (
    <div className="studio-scroll" style={e ? domainStyle(e.d) : undefined}>
      <div className="term-detail" data-variant="drawer">
        <header className="detail-head">
          <div className="detail-head-row">
            {e && <DomainPill domain={e.d} />}
            <div className="detail-actions">{closeButton}</div>
          </div>
          <h2 id="studio-title" className="detail-title">
            {e?.t ?? slug}
          </h2>
          {e && <p className="detail-def">{e.sh}</p>}
        </header>
        {error ? (
          <p className="studio-status" role="alert">
            Couldn’t load the live demo ({error}).{' '}
            <button type="button" className="link-btn" onClick={onRetry}>
              Retry
            </button>{' '}
            or open the <a href={`/terms/${slug}`}>full page</a>.
          </p>
        ) : (
          <p className="studio-status muted" aria-live="polite">
            Loading live demo…
          </p>
        )}
      </div>
    </div>
  );
}
