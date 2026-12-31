import { useEffect, useRef, useState } from 'react';
import { TEXT_GOES_TO } from '../../config/matcher';
import type { DomainSlug } from '../../data/types';
import { CopyButton, SaveButton } from './ui';

interface FoundTerm {
  slug: string;
  term: string;
  domain: DomainSlug;
  antiPatternsToAvoid: string[];
  /** Present when the model matched: what could go wrong in this request. */
  why?: string;
}
interface Answer {
  request: string;
  recommendedTerms: FoundTerm[];
  reframedPromptScaffold: string;
  matchedBy?: 'model' | 'keywords';
  fallback?: 'unavailable' | 'visitor_limit' | 'busy' | 'failed';
}

/** How the terms were found, shown whether or not there are any. */
function matchNote(r: Answer): string {
  if (r.matchedBy === 'model') return 'An AI model picked these from the lexicon, going only by your text.';
  if (r.fallback === 'visitor_limit') return 'Your network has reached its AI matching limit for this minute, so this compares wording.';
  if (r.fallback === 'busy') return 'AI matching has reached its limit for now, so this compares wording.';
  if (r.fallback === 'failed') return 'AI matching did not answer, so this compares wording.';
  return 'Matched on wording.';
}

const EXAMPLES = ['customers get charged twice when checkout retries', 'revenue doubled after I joined two tables', 'our agent keeps calling the same tool'];

const KEPT = 'builderlexicon:last-answer';

/**
 * The plain-words box and its answer. The last answer is kept for the tab, so opening a term and pressing Back returns
 * to it. `aside` is what fills the second column until there is an answer.
 */
export function Ask({ aside }: { aside: React.ReactNode }) {
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const reqId = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const out = useRef<HTMLElement>(null);

  useEffect(() => {
    const carried = new URLSearchParams(window.location.search).get('ask')?.trim();
    const nav = performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (carried) {
      setDraft(carried.slice(0, 2000));
      field.current?.focus();
    } else if (nav?.type === 'back_forward') {
      try {
        const kept = JSON.parse(sessionStorage.getItem(KEPT) ?? 'null') as Answer | null;
        if (kept) {
          setDraft(kept.request);
          setAnswer(kept);
        }
      } catch {
        /* nothing kept */
      }
    }
    return () => abort.current?.abort();
  }, []);

  function clear() {
    abort.current?.abort();
    reqId.current++;
    setAnswer(null);
    setErr(null);
    setBusy(false);
    setDraft('');
    try {
      sessionStorage.removeItem(KEPT);
    } catch {
      /* storage unavailable */
    }
    field.current?.focus();
  }

  async function run(text: string) {
    const trimmed = text.trim();
    abort.current?.abort();
    const id = ++reqId.current;
    setAnswer(null);
    if (trimmed.length < 5) {
      setBusy(false);
      setErr('Describe what you are building or what is going wrong, in a few words.');
      field.current?.focus();
      return;
    }
    const ac = new AbortController();
    abort.current = ac;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch('/api/match.json', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ request: trimmed, sentTo: TEXT_GOES_TO }),
        signal: ac.signal,
      });
      const data = (await res.json()) as Answer & { message?: string; error?: string };
      if (id !== reqId.current) return;
      if (!res.ok) {
        setErr(data.message || data.error || `Request failed (${res.status})`);
        return;
      }
      setAnswer(data);
      try {
        sessionStorage.setItem(KEPT, JSON.stringify(data));
      } catch {
        /* the answer still shows; it just will not survive a page change */
      }
      requestAnimationFrame(() => {
        const box = out.current?.getBoundingClientRect();
        if (box && box.top > window.innerHeight * 0.6) out.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
    } catch (e) {
      if (id !== reqId.current || (e instanceof Error && e.name === 'AbortError')) return;
      setErr('The lookup did not go through. Check your connection and try again.');
    } finally {
      if (id === reqId.current) setBusy(false);
    }
  }

  return (
    <>
      <form
        className="ask"
        id="ask"
        onSubmit={(e) => {
          e.preventDefault();
          void run(draft);
        }}
      >
        <label htmlFor="ask-text">Describe what you are building or what is going wrong, in your own words.</label>
        <div className="ask-box">
          <textarea
            ref={field}
            id="ask-text"
            rows={2}
            maxLength={2000}
            value={draft}
            aria-describedby="ask-note"
            placeholder="Revenue doubled after I joined two tables"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault();
                void run(draft);
              }
            }}
          />
          <div className="ask-act">
            <p>
              Try{' '}
              <button
                type="button"
                onClick={() => {
                  setDraft(EXAMPLES[0]);
                  void run(EXAMPLES[0]);
                }}
              >
                {EXAMPLES[0]}
              </button>
            </p>
            <button type="submit" className="btn" disabled={busy}>
              {busy ? 'Finding terms…' : 'Ground prompt'}
            </button>
          </div>
        </div>
        {err && (
          <p className="ask-err" role="alert">
            {err}
          </p>
        )}
        <p className="fine" id="ask-note">
          Finds the terms that match your problem. We may send your text to OpenAI, where an AI model finds terms. Leave out secrets and customer data.
        </p>
      </form>
      <div className="ask-side">
        {!busy && !answer && aside}
        <div aria-live="polite">
        {busy ? (
          <section className="answer answer-wait" ref={out}>
            <h2>Finding terms for your text</h2>
            <div aria-hidden="true"><i /><i /><i /></div>
          </section>
        ) : answer ? (
          <section className="answer" ref={out} aria-label="Terms for your text">
            <header>
              <h2>{answer.recommendedTerms.length ? 'Terms for your text' : 'No term clearly fits'}</h2>
              <button type="button" className="text-btn" onClick={clear}>
                Clear
              </button>
            </header>
            {answer.recommendedTerms.length ? (
              <>
                <ul>
                  {answer.recommendedTerms.map((t) => (
                    <li key={t.slug}>
                      <div>
                        <h3>
                          <a href={`/terms/${t.slug}`}>{t.term}</a>
                        </h3>
                        {t.why && <p>{t.why}</p>}
                        {t.antiPatternsToAvoid[0] && (
                          <p className="answer-avoid">
                            <b>Avoid:</b> {t.antiPatternsToAvoid[0].replace(/`/g, '')}
                          </p>
                        )}
                      </div>
                      <SaveButton slug={t.slug} term={t.term} compact />
                    </li>
                  ))}
                </ul>
                <CopyButton text={answer.reframedPromptScaffold} label="Copy as a prompt for your agent" />
                <p className="fine">{matchNote(answer)} Keep the terms that fit your problem and ignore the rest.</p>
              </>
            ) : (
              <p>
                {answer.matchedBy === 'model' ? '' : `${matchNote(answer)} `}
                Add what the data or the code looks like and try again, or <a href="#terms">browse the terms</a>. Your coding agent sees more than this box does, so you can also{' '}
                <a href="#connect">let it look terms up</a>.
              </p>
            )}
          </section>
        ) : null}
        </div>
      </div>
    </>
  );
}
