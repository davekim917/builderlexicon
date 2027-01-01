import { useEffect, useState } from 'react';
import { SCENES } from '../components/demos/scenes';
import { BRAND } from '../config/brand';
import { getDomain } from '../data/domains';
import { SHORT_NAMES } from '../data/shortNames';
import type { Credits } from '../data/credits';
import type { DomainSlug, TermRecord } from '../data/types';
import { formatPrompt, promptAvoid, promptRule, type PromptMode } from '../lib/promptCore';
import { ENTRIES, getEntry, type CompactEntry } from './catalog';
import { Ask } from './components/Ask';
import { Frame } from './components/Chrome';
import { Connect } from './components/Connect';
import { CreditsPage } from './components/Credits';
import { TermDetail } from './components/TermDetail';
import { TermRows, TermTiles, TopicTiles, type Tiles } from './components/Tiles';
import { CopyButton, useMounted } from './components/ui';
import { restoreHearts, setHearts, useHearts } from './hooks';
import { LEADS, nextLeads } from './leads';
import { LETTERS, byTitle, letterOf } from './order';
import { clientSearch } from './search';
import { cachedTerm, seedTerms, useFullTerms } from './termStore';
import { notify } from './toast';

export type Route =
  /** `lead` is the slug of the day's demo; the server picks it, so the browser draws the same one. */
  | { kind: 'home'; lead?: string }
  | { kind: 'letter'; letter: string }
  /** The browser reads ?q= itself, so the server keeps one copy of this page for every search. */
  | { kind: 'search' }
  | { kind: 'saved' }
  | { kind: 'credits' }
  | { kind: 'domain'; domain: DomainSlug }
  | { kind: 'term'; slug: string };

export interface AppProps {
  route: Route;
  origin: string;
  /** The full record on a term's page; saved terms load theirs when a prompt needs them. */
  seed?: TermRecord[];
  /** On a topic's page. The browser has no other copy of the drawings. */
  tiles?: Tiles;
  /** On the credits page only. */
  credits?: Credits;
}

export function App({ route, origin, seed, tiles, credits }: AppProps) {
  seedTerms(seed);
  switch (route.kind) {
    case 'home':
      return <HomePage origin={origin} lead={route.lead} />;
    case 'letter':
      return <LetterPage letter={route.letter} origin={origin} />;
    case 'search':
      return <SearchPage origin={origin} />;
    case 'credits':
      return (
        <Frame origin={origin}>
          <CreditsPage credits={credits!} />
        </Frame>
      );
    case 'saved':
      return <SavedPage origin={origin} />;
    case 'domain':
      return <TopicPage domain={route.domain} origin={origin} tiles={tiles ?? {}} />;
    case 'term':
      return <TermPage slug={route.slug} origin={origin} />;
  }
}

/** What the topic covers, without the aside after the dash. */
const topicLine = (s: string) => `${s.split(' — ')[0].replace(/\.$/, '')}.`;

function Letters({ current }: { current?: string }) {
  return (
    <nav className="az" aria-label="Terms by first letter">
      {LETTERS.map((l) => (
        <a key={l} href={`/letters/${l === '#' ? '0-9' : l.toLowerCase()}`} aria-current={current === l ? 'page' : undefined} aria-label={l === '#' ? 'Numbers' : l}>
          {l}
        </a>
      ))}
    </nav>
  );
}

const nameOf = (slug: string) => SHORT_NAMES[slug] ?? getEntry(slug)!.t;

function HomePage({ origin, lead }: { origin: string; lead?: string }) {
  const today = LEADS.find((l) => l.slug === lead) ?? LEADS[0];
  const Scene = SCENES[today.slug];
  return (
    <Frame origin={origin} topics={{ current: 'all' }} solo>
      <section className="top" aria-labelledby="tagline">
        <div className="top-copy">
          <h1 id="tagline">
            {BRAND.tagline.split('. ').map((s, i, all) => (
              <span key={s}>{i < all.length - 1 ? `${s}. ` : s}</span>
            ))}
          </h1>
          <p className="lede">Once you know the word, you can name the problem and ask for the right fix.</p>
        </div>
        <Ask
          aside={
            <section className="lead" aria-labelledby="lead">
              <h2 id="lead">
                <a href={`/terms/${today.slug}`}>{nameOf(today.slug)}</a>
              </h2>
              <p>{today.line}</p>
              <Scene />
              <p className="lead-more">
                Other demos:{' '}
                {nextLeads(today.slug, 4).map((slug, i) => (
                  <span key={slug}>
                    {i > 0 && ', '}
                    <a href={`/terms/${slug}`}>{nameOf(slug)}</a>
                  </span>
                ))}
              </p>
            </section>
          }
        />
        <Connect origin={origin} />
      </section>
      <section className="sec" id="terms" aria-labelledby="topics-title">
        {/* Where links to the old catalog, and the structured data, point. */}
        <span id="lexicon" />
        <header>
          <h2 id="topics-title">Browse {ENTRIES.length.toLocaleString('en-US')} terms by topic</h2>
        </header>
        <TopicTiles />
        <Letters />
      </section>
    </Frame>
  );
}

function LetterPage({ letter, origin }: { letter: string; origin: string }) {
  const list = ENTRIES.filter((e) => letterOf(e) === letter).sort(byTitle);
  return (
    <Frame origin={origin}>
      <Letters current={letter} />
      <section className="sec">
        <header>
          <h1>{letter === '#' ? 'Terms starting with a number' : `Terms starting with ${letter}`}</h1>
        </header>
        <TermRows key={letter} entries={list} />
      </section>
    </Frame>
  );
}

function TopicPage({ domain, origin, tiles }: { domain: DomainSlug; origin: string; tiles: Tiles }) {
  const d = getDomain(domain)!;
  const shown = (e: CompactEntry) => SHORT_NAMES[e.s] ?? e.t;
  const list = ENTRIES.filter((e) => e.d === domain).sort((a, b) => shown(a).localeCompare(shown(b), 'en', { sensitivity: 'base' }));
  return (
    <Frame origin={origin} topics={{ current: domain }}>
      <section className="sec sec-first">
        <header>
          <h1>{d.name}</h1>
          <p>{topicLine(d.description)}</p>
        </header>
        <TermTiles entries={list} tiles={tiles} />
      </section>
    </Frame>
  );
}

function SearchPage({ origin }: { origin: string }) {
  const [q, setQ] = useState<string | null>(null);
  useEffect(() => {
    const read = () => setQ(new URLSearchParams(window.location.search).get('q')?.trim() ?? '');
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);
  const hits = q ? clientSearch(q) : [];
  const low = q?.toLowerCase() ?? '';
  return (
    <Frame origin={origin} query={q ?? ''}>
      <section className="sec sec-first">
        <header>
          <h1>{q === null ? 'Searching' : hits.length ? `${hits.length} ${hits.length === 1 ? 'term' : 'terms'} for “${q}”` : `No term matches “${q}”`}</h1>
          {q !== null && (
            <p>
              {hits.length ? 'Closest first. Not what you meant? ' : ''}
              <a href={`/?ask=${encodeURIComponent(q)}#ask`}>Describe the problem in your own words</a> and get the terms that fit.
            </p>
          )}
        </header>
        <TermRows key={q ?? ''} entries={hits} said={(e) => e.a.find((a) => a.toLowerCase().includes(low))} />
      </section>
    </Frame>
  );
}

function SavedPage({ origin }: { origin: string }) {
  const ready = useMounted();
  const saved = useHearts();
  const [mode, setMode] = useState<PromptMode>('build');
  // Newest first: the last thing saved is the likeliest to be wanted.
  const slugs = [...saved].reverse();
  const entries = slugs.map(getEntry).filter((e): e is CompactEntry => Boolean(e));
  const full = useFullTerms(slugs);
  const waiting = full.pending.length > 0;
  const prompt = formatPrompt(full.terms, mode, origin);
  return (
    <Frame origin={origin} saved>
      <section className="sec sec-first">
        <header>
          <h1>Saved terms</h1>
          <p>{entries.length ? 'Kept in this browser. Copy them as one prompt, and your coding agent works to every rule below.' : 'Kept in this browser, so they are here when you come back.'}</p>
        </header>
        {ready && !entries.length && (
          <div className="empty">
            <p>
              Nothing saved yet. Press <b>Save</b> on a term’s page, or the bookmark beside its name in a list, and it shows up here.
            </p>
            <a href="/#terms" className="btn">
              Browse the terms
            </a>
          </div>
        )}
        {entries.length > 0 && (
          <>
            <div className="saved-bar">
              <fieldset>
                <legend>What should your agent do with them?</legend>
                <div className="pair pair-plain">
                  <button type="button" aria-pressed={mode === 'build'} onClick={() => setMode('build')}>
                    <span>Build to them</span>
                    <small>Follow each rule while writing new work</small>
                  </button>
                  <button type="button" aria-pressed={mode === 'review'} onClick={() => setMode('review')}>
                    <span>Check against them</span>
                    <small>Audit work that already exists</small>
                  </button>
                </div>
              </fieldset>
              <div className="saved-act">
                <CopyButton text={prompt} disabled={waiting || full.failed.length > 0} label={waiting ? 'Loading terms…' : 'Copy for your agent'} />
                <button
                  type="button"
                  className="btn btn-line"
                  onClick={() => {
                    const before = saved;
                    setHearts([]);
                    notify({ text: 'Removed every saved term.', undo: () => restoreHearts(before) });
                  }}
                >
                  Remove all
                </button>
              </div>
              {full.failed.length > 0 && (
                <p className="ask-err" role="alert">
                  {full.failed.map((s) => getEntry(s)?.t ?? s).join(', ')} did not load, so the prompt is not complete yet.{' '}
                  <button type="button" className="text-btn" onClick={full.retry}>
                    Try again
                  </button>
                </p>
              )}
              <details>
                <summary>See the prompt</summary>
                <pre tabIndex={0}>{prompt}</pre>
              </details>
            </div>
            <TermRows entries={entries} />
          </>
        )}
      </section>
    </Frame>
  );
}

function TermPage({ slug, origin }: { slug: string; origin: string }) {
  const term = cachedTerm(slug);
  if (!term) throw new Error(`[builderlexicon] term page ${slug} rendered without its seeded record`);
  const d = getDomain(term.domain)!;
  const shown = (e: CompactEntry) => SHORT_NAMES[e.s] ?? e.t;
  const siblings = ENTRIES.filter((e) => e.d === term.domain).sort((a, b) => shown(a).localeCompare(shown(b), 'en', { sensitivity: 'base' }));
  const related = [...new Set([...term.companionTerms, ...term.relatedTerms])].map(getEntry).filter((e): e is CompactEntry => Boolean(e));
  return (
    <Frame origin={origin} topics={{ current: term.domain, siblings, slug }}>
      <nav className="crumb" aria-label="Breadcrumb">
        <span className="crumb-top">
          <a href="/#terms">All terms</a> <span aria-hidden="true">/</span>
        </span>{' '}
        <a href={`/domains/${d.id}`}>{d.name}</a>
      </nav>
      <TermDetail term={term} rule={promptRule(term)} avoid={promptAvoid(term)} prompt={formatPrompt([term], 'build', origin)} />
      {related.length > 0 && (
        <section className="sec related" aria-labelledby="related">
          <header>
            <h2 id="related">Related terms</h2>
          </header>
          <TermRows entries={related} />
        </section>
      )}
    </Frame>
  );
}
