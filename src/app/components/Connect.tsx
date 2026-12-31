import { useRef, useState } from 'react';
import { BRAND, originUrls } from '../../config/brand';
import { CopyButton } from './ui';

/** Setup for each agent: one line to copy. */
export function Connect({ origin }: { origin: string }) {
  const { mcp } = originUrls(origin);
  const name = BRAND.mcpServerName;
  const agents = [
    { label: 'Claude Code', command: `claude mcp add --transport http ${name} ${mcp}`, note: 'Run it in a terminal.' },
    { label: 'Codex', command: `codex mcp add ${name} --url ${mcp}`, note: 'Run it in a terminal.' },
    { label: 'Cursor', command: `{ "mcpServers": { "${name}": { "url": "${mcp}" } } }`, note: 'Goes in .cursor/mcp.json.' },
    { label: 'Other', command: mcp, note: 'Any client that speaks Streamable HTTP.' },
  ];
  const [on, setOn] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const move = (to: number) => {
    const i = (to + agents.length) % agents.length;
    setOn(i);
    tabs.current[i]?.focus();
  };
  return (
    <section className="connect" id="connect" aria-labelledby="connect-title">
      <h2 id="connect-title">Connect MCP</h2>
      <div role="tablist" aria-label="Your agent">
        {agents.map((a, i) => (
          <button
            key={a.label}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`agent-${i}`}
            aria-controls="agent-panel"
            aria-selected={on === i}
            tabIndex={on === i ? 0 : -1}
            onClick={() => setOn(i)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') move(i + 1);
              else if (e.key === 'ArrowLeft') move(i - 1);
            }}
          >
            {a.label}
          </button>
        ))}
      </div>
      <div className="connect-panel" role="tabpanel" id="agent-panel" aria-labelledby={`agent-${on}`}>
        <div className="cmd">
          <code tabIndex={0}>{agents[on].command}</code>
          <CopyButton text={agents[on].command} label="Copy" className="cmd-copy" ariaLabel={`Copy the ${agents[on].label} setup`} />
        </div>
        <p className="fine">{agents[on].note} Your agent looks terms up while it plans. Free, with no key and no sign-up.</p>
      </div>
    </section>
  );
}
