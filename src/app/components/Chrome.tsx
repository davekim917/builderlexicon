import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { BRAND, originUrls } from '../../config/brand';
import { useHearts } from '../hooks';
import { Toast } from '../toast';
import { SearchBox } from './SearchBox';
import { Topics, type TopicsProps } from './Topics';
import { BookmarkIcon, GridMark } from './ui';

type Theme = 'light' | 'dark';

function ThemeToggle() {
  // The page arrives dark; a script in the head has already applied a stored choice before the first paint.
  const [theme, setTheme] = useState<Theme>('dark');
  useEffect(() => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'), []);
  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className="theme"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={() => {
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem(BRAND.themeStorageKey, next);
        } catch {
          /* non-persistent theme is acceptable */
        }
        setTheme(next);
      }}
    >
      <svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true">
        <circle cx="8.5" cy="8.5" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8.5 1.5a7 7 0 0 1 0 14z" fill="currentColor" />
      </svg>
    </button>
  );
}

function Header({ query, saved = false, topics }: { query?: string; saved?: boolean; topics: ReactNode }) {
  const count = useHearts().length;
  return (
    <header className="head">
      <a href="/" className="word" aria-label={`${BRAND.name} home`}>
        <GridMark />
        {BRAND.name}
      </a>
      {topics}
      <SearchBox initial={query} />
      <nav className="nav" aria-label="Site">
        <a href="/#connect" className="nav-wide">
          MCP &amp; API
        </a>
        <a href="/SKILL.md" className="nav-wide">
          SKILL.md
        </a>
        <a href={BRAND.repoUrl} className="nav-wide">
          GitHub
        </a>
        <a href="/saved" className="nav-saved" aria-current={saved ? 'page' : undefined} aria-label={count ? `Saved terms, ${count}` : 'Saved terms'}>
          <BookmarkIcon filled={count > 0} />
          Saved{count > 0 && <b>{count}</b>}
        </a>
        <ThemeToggle />
      </nav>
    </header>
  );
}

function Footer({ origin }: { origin: string }) {
  const u = originUrls(origin);
  return (
    <footer className="foot">
      <p data-testid="footer-badge">
        Built by <a href="https://davekim.dev">Dave</a>
      </p>
      <p>
        <a href="/credits">Credits and thanks</a>
        <a href="/#connect">MCP &amp; API</a>
        <a href="/SKILL.md">SKILL.md</a>
        <a href="/api/terms.json">/api/terms.json</a>
        <a href="/api/domains.json">/api/domains.json</a>
        <a href={`/cli/${BRAND.cliFile}`}>/cli/{BRAND.cliFile}</a>
        <a href={BRAND.repoUrl}>GitHub</a>
        <span>MCP: {u.mcp}</span>
      </p>
    </footer>
  );
}

/** Header, topic column, page and footer. */
export function Frame({ origin, topics = {}, query, saved, solo = false, children }: { origin: string; topics?: TopicsProps; query?: string; saved?: boolean; /** No topic column on wide screens: the page itself lists the topics. */ solo?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus();
  }, []);
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header
        query={query}
        saved={saved}
        topics={
          <button ref={opener} type="button" className="topics-open" aria-expanded={open} aria-controls="topics" onClick={() => setOpen(true)}>
            Topics
          </button>
        }
      />
      <div className={solo ? 'frame solo' : 'frame'}>
        <Topics {...topics} open={open} onClose={close} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
      </div>
      <Footer origin={origin} />
      <Toast />
    </>
  );
}
