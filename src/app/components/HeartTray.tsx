import { useState } from 'react';
import { getTerm } from '../../data/terms';
import { buildPrompt, type PromptMode } from '../../lib/lexicon';
import { Sheet } from './Sheet';
import { CopyButton, HeartIcon, domainStyle } from './ui';

export function HeartTray({
  hearts,
  origin,
  onRemove,
  onClear,
}: {
  hearts: string[];
  origin: string;
  onRemove: (slug: string) => void;
  onClear: () => void;
}) {
  const [mode, setMode] = useState<PromptMode>('build');
  const [builderOpen, setBuilderOpen] = useState(false);
  const count = hearts.length;
  const prompt = buildPrompt(hearts, mode, origin);
  const shown = count > 0;

  return (
    <>
      <div className="tray" data-shown={shown} aria-hidden={!shown} inert={!shown}>
        <div className="tray-inner">
          <span className="tray-count">
            <HeartIcon filled /> <span className="tabular">{count}</span> {count === 1 ? 'term' : 'terms'} saved
          </span>
          <div className="tray-actions">
            <CopyButton text={() => buildPrompt(hearts, mode, origin)} label={<>Copy<span className="hide-xs"> for your agent</span></>} className="btn btn-primary btn-sm" />
            <button type="button" className="btn btn-ghost btn-sm press" onClick={() => setBuilderOpen(true)} aria-haspopup="dialog">
              <span className="hide-xs">Prompt </span>Builder <span aria-hidden="true">↑</span>
            </button>
            <button type="button" className="btn btn-quiet btn-sm press" onClick={onClear}>
              Clear
            </button>
          </div>
        </div>
      </div>

      <Sheet open={builderOpen && shown} onClose={() => setBuilderOpen(false)} labelledBy="builder-title" kind="builder">
        <div className="builder">
          <div className="builder-head">
            <h2 id="builder-title">Prompt Builder</h2>
            <button type="button" className="icon-btn press" aria-label="Close Prompt Builder" onClick={() => setBuilderOpen(false)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="segmented" role="radiogroup" aria-label="Prompt mode" data-active={mode}>
            <span className="seg-indicator" aria-hidden="true" />
            <button type="button" role="radio" aria-checked={mode === 'build'} className="seg press" onClick={() => setMode('build')}>
              Build / Spec
            </button>
            <button type="button" role="radio" aria-checked={mode === 'review'} className="seg press" onClick={() => setMode('review')}>
              Review / Audit
            </button>
          </div>
          <p className="muted small builder-mode-help">
            {mode === 'build'
              ? 'Tells your agent to apply these standards and avoid every listed anti-pattern while it designs and writes code or SQL.'
              : 'Tells your agent to audit an existing PR, SQL model, pipeline or agent workflow against these terms and flag matches.'}
          </p>
          <div className="chips builder-chips" aria-label="Saved terms">
            {hearts.map((slug) => {
              const t = getTerm(slug);
              if (!t) return null;
              return (
                <span key={slug} className="chip chip-removable" style={domainStyle(t.domain)}>
                  <span className="dot" aria-hidden="true" />
                  {t.term}
                  <button type="button" className="chip-x press" aria-label={`Remove ${t.term}`} onClick={() => onRemove(slug)}>
                    ×
                  </button>
                </span>
              );
            })}
          </div>
          <pre className="prompt-preview mono builder-prompt" tabIndex={0} aria-label="Generated prompt">
            {prompt}
          </pre>
          <div className="builder-foot">
            <CopyButton text={prompt} label="Copy prompt" />
            <span className="muted small tabular">{prompt.length.toLocaleString('en-US')} chars · Markdown</span>
          </div>
        </div>
      </Sheet>
    </>
  );
}
