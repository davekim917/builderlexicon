import { useState } from 'react';
import { BRAND, originUrls } from '../../config/brand';
import { DOMAINS } from '../../data/domains';
import { formatPrompt } from '../../lib/promptCore';
import { TOTAL_TERMS } from '../catalog';
import { useFullTerms } from '../termStore';
import { CopyButton, domainStyle } from './ui';
import { PromptLoadStatus } from './HeartTray';

type Tab = 'prompt' | 'mcp';

function CommandRow({ label, command }: { label: string; command: string }) {
  return (
    <div className="cmd-row">
      <div className="cmd-label">{label}</div>
      <div className="cmd-box">
        <code className="mono">{command}</code>
        <CopyButton text={command} label="Copy" className="btn btn-mini" ariaLabel={`Copy ${label} command`} />
      </div>
    </div>
  );
}

export function Hero({ origin, hearts }: { origin: string; hearts: string[] }) {
  const [tab, setTab] = useState<Tab>('prompt');
  const u = originUrls(origin);
  const saved = useFullTerms(hearts);
  const prompt = formatPrompt(saved.terms, 'build', origin);
  const loading = saved.pending.length + saved.failed.length > 0;
  return (
    <section className="hero wrap" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow mono">
          DATA &amp; AI LEXICON · {DOMAINS.length} DOMAINS · {TOTAL_TERMS} TERMS · 100% LIVE DEMOS · FREE MCP
        </p>
        <h1 id="hero-title">{BRAND.tagline}</h1>
        <p className="hero-sub">
          Name the exact mechanism — <em>fanout join</em>, <em>walk-forward validation</em>, <em>SCD Type 2</em> — instead of
          describing symptoms. Each term ships a live micro-demo, typical values, and the anti-patterns agents fall into, ready to
          paste into your prompt or pull over MCP.
        </p>
        <ul className="hero-domains" aria-label="Domains">
          {DOMAINS.map((d) => (
            <li key={d.id} style={domainStyle(d.id)}>
              <a href={`/domains/${d.id}`}>
                <span className="dot" aria-hidden="true" />
                {d.shortName}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="connect-card" id="connect">
        <div className="tabs" role="tablist" aria-label="Connect your agent" data-active={tab}>
          <span className="tab-indicator" aria-hidden="true" />
          <button role="tab" type="button" id="tab-prompt" aria-controls="panel-prompt" aria-selected={tab === 'prompt'} className="tab press" onClick={() => setTab('prompt')}>
            Copy Prompt
          </button>
          <button role="tab" type="button" id="tab-mcp" aria-controls="panel-mcp" aria-selected={tab === 'mcp'} className="tab press" onClick={() => setTab('mcp')}>
            Connect MCP
          </button>
        </div>

        {tab === 'prompt' ? (
          <div role="tabpanel" id="panel-prompt" aria-labelledby="tab-prompt" className="tab-panel">
            <ol className="steps mono">
              <li>
                <span>01</span> Heart terms
              </li>
              <li>
                <span>02</span> Copy prompt
              </li>
              <li>
                <span>03</span> Paste into your agent
              </li>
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
        ) : (
          <div role="tabpanel" id="panel-mcp" aria-labelledby="tab-mcp" className="tab-panel">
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
              <span className="muted">5 tools · read-only · no key</span>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
