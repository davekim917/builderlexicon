import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { TEXT_GOES_TO } from '../../config/matcher';
import { BRAND, originUrls } from '../../config/brand';
import { SPOTLIGHT_DOMAINS, domainsByDiscipline } from '../../data/domains';
import type { Domain, DomainSlug, SynthesisMode } from '../../data/types';
import { formatPrompt } from '../../lib/promptCore';
import { useFullTerms } from '../termStore';
import { CopyButton, domainStyle } from './ui';
import { PromptLoadStatus } from './HeartTray';

type Tab = 'ground' | 'prompt' | 'mcp';
const TAB_ORDER: readonly Tab[] = ['ground', 'prompt', 'mcp'];

interface GroundApiTerm {
  slug: string;
  term: string;
  domain: DomainSlug;
  antiPatternsToAvoid: string[];
  url: string;
  /** Present when the model matched: what could go wrong in this request. */
  why?: string;
}

interface GroundApiResponse {
  request: string;
  detectedDomains: DomainSlug[];
  recommendedTerms: GroundApiTerm[];
  reframedPromptScaffold: string;
  synthesisMode: SynthesisMode;
  synthesisLabel: string;
  matchedBy?: 'model' | 'keywords';
  fallback?: 'unavailable' | 'visitor_limit' | 'busy' | 'failed';
}

/** How the terms were found, shown whether or not there are any. */
function matchNote(r: GroundApiResponse): string {
  if (r.matchedBy === 'model') return 'An AI model picked these from the lexicon, going only by your text.';
  if (r.fallback === 'visitor_limit') return 'Your network has reached its AI matching limit for this minute, so this compares wording.';
  if (r.fallback === 'busy') return 'AI matching has reached its limit for now, so this compares wording.';
  if (r.fallback === 'failed') return 'AI matching did not answer, so this compares wording.';
  return 'Matched on wording.';
}

const EXAMPLE_PROMPTS: ReadonlyArray<{ label: string; prompt: string }> = [
  { label: 'Checkout retries', prompt: 'Prevent double charges on checkout POST retries and handle Kafka dual-writes safely' },
  { label: 'Churn & forecast', prompt: 'Build a churn dashboard and forecast revenue for next quarter' },
  { label: 'PM outcomes', prompt: "Our team ships features every sprint but retention metrics don't move" },
];

/** Specialist (non-spotlight) domains grouped by discipline; computed once, identical on server and client. */
const SPECIALIST_GROUPS = domainsByDiscipline((d) => !d.spotlight);

function HeroDomainLink({ d }: { d: Domain }) {
  return (
    <li style={domainStyle(d.id)}>
      <a href={`/domains/${d.id}`} title={d.name}>
        <span className="dot" aria-hidden="true" />
        {d.shortName}
      </a>
    </li>
  );
}

/**
 * Hero domain pills: spotlight domains up front, specialist domains behind an "All domains"
 * disclosure grouped by discipline. Every domain stays searchable and listed in the filter bar.
 */
export function HeroDomains() {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="hero-domains-block">
      <ul className="hero-domains" aria-label="Spotlight domains">
        {SPOTLIGHT_DOMAINS.map((d) => (
          <HeroDomainLink key={d.id} d={d} />
        ))}
        {SPECIALIST_GROUPS.length > 0 && (
          <li className="hero-domains-toggle">
            <button type="button" className="press" aria-expanded={expanded} aria-controls="hero-domains-more" onClick={() => setExpanded((v) => !v)}>
              {expanded ? 'Fewer domains' : 'All domains'}
              <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
                <path d={expanded ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </li>
        )}
      </ul>
      {SPECIALIST_GROUPS.length > 0 && (
        <div id="hero-domains-more" className="hero-domains-more" hidden={!expanded}>
          {SPECIALIST_GROUPS.map((g) => (
            <div key={g.discipline.id} className="hero-domains-group">
              <span className="hero-domains-group-label" id={`hero-discipline-${g.discipline.id}`}>
                {g.discipline.label}
              </span>
              <ul className="hero-domains" aria-labelledby={`hero-discipline-${g.discipline.id}`}>
                {g.domains.map((d) => (
                  <HeroDomainLink key={d.id} d={d} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CommandRow({ label, command }: { label: string; command: string }) {
  return (
    <div className="cmd-row">
      <div className="cmd-label">{label}</div>
      <div className="cmd-box">
        <code className="mono" tabIndex={0}>{command}</code>
        <CopyButton text={command} label="Copy" className="btn btn-mini" ariaLabel={`Copy ${label} command`} />
      </div>
    </div>
  );
}

export function Hero({ origin, hearts, onOpenTerm }: { origin: string; hearts: string[]; onOpenTerm?: (slug: string, trigger?: HTMLElement) => void }) {
  const [tab, setTab] = useState<Tab>('ground');
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<GroundApiResponse | null>(null);
  const reqIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ ground: null, prompt: null, mcp: null });

  useEffect(() => () => abortRef.current?.abort(), []);

  const u = originUrls(origin);
  const saved = useFullTerms(hearts);
  const prompt = formatPrompt(saved.terms, 'build', origin);
  const loading = saved.pending.length + saved.failed.length > 0;

  async function runGround(text: string) {
    const trimmed = text.trim();
    abortRef.current?.abort();
    const myId = ++reqIdRef.current;
    if (trimmed.length < 5) {
      setBusy(false);
      setErr('Describe what you are building or fixing in at least 5 characters.');
      setResult(null);
      return;
    }
    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);
    setErr(null);
    setResult(null);
    try {
      const res = await fetch('/api/match.json', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ request: trimmed, sentTo: TEXT_GOES_TO }),
        signal: ac.signal,
      });
      const data = (await res.json()) as GroundApiResponse & { message?: string; error?: string };
      if (myId !== reqIdRef.current) return;
      if (!res.ok) {
        setErr(data.message || data.error || `Request failed (${res.status})`);
        setResult(null);
        return;
      }
      setResult(data);
    } catch (e) {
      if (myId !== reqIdRef.current) return;
      if (e instanceof Error && e.name === 'AbortError') return;
      setErr('Something went wrong while finding terms. Please try again.');
      setResult(null);
    } finally {
      if (myId === reqIdRef.current) setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void runGround(draft);
  }

  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, current: Tab) {
    const idx = TAB_ORDER.indexOf(current);
    let next: Tab | null = null;
    if (e.key === 'ArrowRight') next = TAB_ORDER[(idx + 1) % TAB_ORDER.length];
    else if (e.key === 'ArrowLeft') next = TAB_ORDER[(idx - 1 + TAB_ORDER.length) % TAB_ORDER.length];
    else if (e.key === 'Home') next = TAB_ORDER[0];
    else if (e.key === 'End') next = TAB_ORDER[TAB_ORDER.length - 1];
    if (!next) return;
    e.preventDefault();
    selectTab(next);
  }

  function selectTab(next: Tab) {
    setTab(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <section className="hero wrap" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title">{BRAND.tagline}</h1>
        <p className="hero-sub">
          Once you know the word, you can name the problem and ask for the right fix. Think <em>fanout join</em>,{' '}
          <em>API idempotency keys</em> or <em>walk-forward validation</em>. Every term here has a live demo, typical values and the mistakes agents tend to make.
        </p>
        <div className="hero-agent">
          <h2>Let your agent look terms up while it plans</h2>
          <CommandRow label="Claude Code" command={`claude mcp add --transport http ${BRAND.mcpServerName} ${u.mcp}`} />
          <p className="small muted">
            Free, with no key and no sign-up.{' '}
            <button type="button" className="link-btn" onClick={() => selectTab('mcp')}>
              Set up Codex, Cursor and others
            </button>
          </p>
        </div>
        <HeroDomains />
      </div>

      <div className="connect-card" id="connect">
        <div className="tabs tabs-3" role="tablist" aria-label="Use BuilderLexicon" data-active={tab}>
          <span className="tab-indicator" aria-hidden="true" />
          <button
            ref={(el) => {
              tabRefs.current.ground = el;
            }}
            role="tab"
            type="button"
            id="tab-ground"
            aria-controls="panel-ground"
            aria-selected={tab === 'ground'}
            tabIndex={tab === 'ground' ? 0 : -1}
            className="tab press"
            onClick={() => setTab('ground')}
            onKeyDown={(e) => onTabKeyDown(e, 'ground')}
          >
            Find terms
          </button>
          <button
            ref={(el) => {
              tabRefs.current.prompt = el;
            }}
            role="tab"
            type="button"
            id="tab-prompt"
            aria-controls="panel-prompt"
            aria-selected={tab === 'prompt'}
            tabIndex={tab === 'prompt' ? 0 : -1}
            className="tab press"
            onClick={() => setTab('prompt')}
            onKeyDown={(e) => onTabKeyDown(e, 'prompt')}
          >
            Copy prompt
          </button>
          <button
            ref={(el) => {
              tabRefs.current.mcp = el;
            }}
            role="tab"
            type="button"
            id="tab-mcp"
            aria-controls="panel-mcp"
            aria-selected={tab === 'mcp'}
            tabIndex={tab === 'mcp' ? 0 : -1}
            className="tab press"
            onClick={() => setTab('mcp')}
            onKeyDown={(e) => onTabKeyDown(e, 'mcp')}
          >
            Connect agent
          </button>
        </div>

        <div role="tabpanel" id="panel-ground" aria-labelledby="tab-ground" className="tab-panel" hidden={tab !== 'ground'}>
          <form className="ground-form" onSubmit={onSubmit}>
            <label htmlFor="hero-ground-input" className="sr-only">
              Describe what you are building or what is going wrong
            </label>
            <textarea
              id="hero-ground-input"
              className="ground-input"
              aria-describedby="hero-ground-privacy"
              rows={2}
              maxLength={2000}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                  e.preventDefault();
                  void runGround(draft);
                }
              }}
              placeholder="Describe what you are building or what is going wrong, in your own words…"
            />
            <div className="ground-examples" aria-label="Example prompts">
              <span className="small muted">Try:</span>
              {EXAMPLE_PROMPTS.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  className="ground-ex press"
                  onClick={() => {
                    setDraft(ex.prompt);
                    void runGround(ex.prompt);
                  }}
                >
                  {ex.label}
                </button>
              ))}
            </div>
            <div className="connect-foot">
              <button type="submit" className="btn btn-primary press" disabled={busy}>
                {busy ? 'Finding terms…' : 'Find terms'}
              </button>
              <span className="muted small" id="hero-ground-privacy">
                We may send your text to OpenAI, where an AI model finds terms. Leave out secrets and customer data.
              </span>
            </div>
          </form>

          {err && (
            <p className="ground-error small" role="alert">
              {err}
            </p>
          )}

          <div aria-live="polite">
            {result && (
              <div className="ground-result">
                {result.recommendedTerms.length > 0 ? (
                  <>
                    <div className="ground-result-head">
                      <span className="ground-mode mono">{result.synthesisLabel}</span>
                      <CopyButton text={result.reframedPromptScaffold} label="Copy prompt with these terms" className="btn btn-mini" ariaLabel="Copy prompt with these terms" />
                    </div>
                    <ul role="list" className={result.matchedBy === 'model' ? 'ground-picks' : 'ground-terms'}>
                      {result.recommendedTerms.map((t) => (
                        <li key={t.slug}>
                          <a
                            href={`/terms/${t.slug}`}
                            className="chip press"
                            style={domainStyle(t.domain)}
                            onClick={(e) => {
                              if (!onOpenTerm || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                              e.preventDefault();
                              onOpenTerm(t.slug, e.currentTarget);
                            }}
                          >
                            <span className="dot" aria-hidden="true" />
                            {t.term}
                          </a>
                          {t.why && <p className="small">{t.why}</p>}
                        </li>
                      ))}
                    </ul>
                    <p className="small muted">{matchNote(result)} Keep the terms that fit your problem and ignore the rest.</p>
                    <ul className="ground-anti small">
                      {result.recommendedTerms.slice(0, 3).map((t) =>
                        t.antiPatternsToAvoid[0] ? (
                          <li key={t.slug}>
                            <strong>Avoid ({t.term}):</strong> {t.antiPatternsToAvoid[0]}
                          </li>
                        ) : null,
                      )}
                    </ul>
                  </>
                ) : (
                  <p className="small muted ground-empty">
                    {result.matchedBy === 'model'
                      ? 'AI matching read your text and found no term that clearly fits. Add what the data or code looks like, or '
                      : `${matchNote(result)} Nothing came close, and comparing wording can miss a problem described in plain English. Name the mechanism you suspect or `}
                    <a href="#lexicon">browse the terms</a>. Your coding agent sees more context than this box, so you can also{' '}
                    <button type="button" className="link-btn" onClick={() => selectTab('mcp')}>
                      connect your agent
                    </button>
                    {' '}and let it look terms up.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div role="tabpanel" id="panel-prompt" aria-labelledby="tab-prompt" className="tab-panel" hidden={tab !== 'prompt'}>
          <ol className="steps" aria-label="How to use saved terms">
            <li>Heart terms</li>
            <li>Copy prompt</li>
            <li>Paste into your agent</li>
          </ol>
          <pre className="prompt-preview mono" tabIndex={0} aria-label="Prompt preview">
            {prompt}
          </pre>
          <PromptLoadStatus state={saved} />
          <div className="connect-foot">
            <CopyButton text={prompt} disabled={loading} label={hearts.length ? `Copy for your agent (${hearts.length})` : 'Copy for your agent'} />
            <span className="muted small">No API key · No sign-up</span>
          </div>
        </div>

        <div role="tabpanel" id="panel-mcp" aria-labelledby="tab-mcp" className="tab-panel" hidden={tab !== 'mcp'}>
          <CommandRow label="Claude Code" command={`claude mcp add --transport http ${BRAND.mcpServerName} ${u.mcp}`} />
          <CommandRow label="Cursor · .cursor/mcp.json" command={`{ "mcpServers": { "${BRAND.mcpServerName}": { "url": "${u.mcp}" } } }`} />
          <CommandRow label="Codex" command={`codex mcp add ${BRAND.mcpServerName} --url ${u.mcp}`} />
          <CommandRow label="Grok & any Streamable HTTP client" command={u.mcp} />
          <p className="connect-links small">
            <a href="/SKILL.md" className="mono">
              /SKILL.md
            </a>
            <a href="/api/terms.json" className="mono">
              /api/terms.json
            </a>
            <a href={`/cli/${BRAND.cliFile}`} className="mono">
              /cli/{BRAND.cliFile}
            </a>
            <span className="muted">6 tools · 2 prompts · read-only · no key</span>
          </p>
        </div>
      </div>
    </section>
  );
}
