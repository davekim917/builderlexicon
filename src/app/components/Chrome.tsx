import { useEffect, useState } from 'react';
import { BRAND, originUrls } from '../../config/brand';
import type { Term } from '../../data/types';
import { GridMark } from './ui';

type Theme = 'light' | 'dark';

function ThemeToggle() {
  // Rendered identically on server and client; the real theme is applied pre-paint by the
  // inline head script and read here after mount.
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    const attr = document.documentElement.dataset.theme as Theme | undefined;
    setTheme(attr ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  }, []);
  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      className="icon-btn press theme-toggle"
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
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
      </svg>
    </button>
  );
}

export function Header({ onHome }: { onHome?: (e: React.MouseEvent) => void }) {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a href="/" className="wordmark press" onClick={onHome} aria-label={`${BRAND.name} home`}>
          <GridMark />
          <span>{BRAND.name}</span>
        </a>
        <nav className="header-nav" aria-label="Primary">
          <a href="/#lexicon" className="nav-link hide-sm">
            Lexicon
          </a>
          <a href="/#connect" className="nav-link hide-sm">
            MCP &amp; API
          </a>
          <a href="/SKILL.md" className="nav-link mono">
            SKILL.md
          </a>
          <ThemeToggle />
          <a href={BRAND.author.workUrl} className="author-pill press" rel="author noopener" target="_blank">
            by {BRAND.author.name}
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Footer({ origin }: { origin: string }) {
  const u = originUrls(origin);
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <p className="footer-credit">
          Built by {BRAND.author.name} · Data platforms &amp; AI agents ·{' '}
          <a href={BRAND.author.workUrl} target="_blank" rel="noopener">
            Work with me
          </a>{' '}
          ·{' '}
          <a href={BRAND.author.callUrl} target="_blank" rel="noopener">
            Book a 30-min intro call
          </a>
        </p>
        <p className="footer-links mono">
          <a href="/SKILL.md">SKILL.md</a>
          <a href="/api/terms.json">/api/terms.json</a>
          <a href="/api/domains.json">/api/domains.json</a>
          <a href={`/cli/${BRAND.cliFile}`}>/cli/{BRAND.cliFile}</a>
          <span>MCP: {u.mcp}</span>
        </p>
      </div>
    </footer>
  );
}

/** Quiet, high-trust consulting block shown only at the end of standalone /terms/:slug pages. */
export function ConsultingBlock({ term }: { term: Term }) {
  return (
    <aside className="consult" aria-labelledby="consult-title" data-testid="consulting-block">
      <div className="consult-grid">
        <div>
          <p className="eyebrow">Applying this on a real stack</p>
          <h2 id="consult-title" className="consult-title">
            Need {term.term} done right in your warehouse or agents?
          </h2>
          <p className="consult-body">
            {BRAND.author.name} designs and builds data platforms and AI agents alongside in-house teams — modeling, pipelines,
            forecasting, and evaluated agent workflows. If this term sits on your critical path, a short call is the quickest way to
            see whether working together makes sense.
          </p>
        </div>
        <div className="consult-actions">
          <a className="btn btn-primary press" href={BRAND.author.workUrl} target="_blank" rel="noopener">
            See how David works →
          </a>
          <a className="btn btn-ghost press" href={BRAND.author.callUrl} target="_blank" rel="noopener">
            Book a 30-min intro call
          </a>
        </div>
      </div>
    </aside>
  );
}
