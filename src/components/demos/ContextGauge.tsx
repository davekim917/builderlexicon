import { useState } from 'react';
import { Demo, Controls, Slider, Toggle, Readouts, Readout } from './kit';

const WINDOW = 200_000;
const SYSTEM = 3_000;
const PINNED = 1_500;
const CONVERSATION = 12_000;

/** Rule adherence falls with the amount of raw tool output in context (illustrative fit). */
export const adherence = (toolTokens: number) => 0.975 - 0.365 * Math.pow(Math.min(1, toolTokens / 180_000), 0.893);

export function model(bloat: number, compaction: boolean) {
  // Compaction trims raw payloads to counts/schemas/top-N rows (~8%) plus a 3k structured summary.
  const tool = compaction ? 3_000 + 0.08 * bloat : bloat;
  const used = SYSTEM + PINNED + CONVERSATION + tool;
  return { tool, used, fill: Math.min(1, used / WINDOW), adherence: adherence(tool), systemShare: SYSTEM / used, segments: { system: SYSTEM, pinned: PINNED, conversation: CONVERSATION, tool } };
}

const k = (n: number) => `${(n / 1000).toFixed(n < 10_000 ? 1 : 0)}k`;

export default function ContextGauge() {
  const [bloat, setBloat] = useState(5_000);
  const [compaction, setCompaction] = useState(false);
  const m = model(bloat, compaction);
  const seg = (n: number) => `${(n / WINDOW) * 100}%`;
  return (
    <Demo
      caption={
        compaction ? (
          <>Compaction trims {k(bloat)} tokens of raw tool output to {k(m.tool)} (counts, schemas, top-N rows + a pinned state summary): rule adherence recovers to <b>{Math.round(m.adherence * 100)}%</b>.</>
        ) : (
          <>
            {k(bloat)} tokens of raw JSON/SQL output fill {Math.round(m.fill * 100)}% of the window; the 3k-token system rules are now <b>{(m.systemShare * 100).toFixed(1)}%</b> of context and simulated rule adherence drops to{' '}
            <b>{Math.round(m.adherence * 100)}%</b>.
          </>
        )
      }
    >
      <Controls>
        <Slider label="Raw tool-output bloat" min={5_000} max={180_000} step={5_000} value={bloat} onChange={setBloat} format={(v) => `${k(v)} tokens`} />
        <Toggle label={`Compaction & tool-output trimming: ${compaction ? 'ON' : 'OFF'}`} checked={compaction} onChange={setCompaction} />
      </Controls>
      <div className="ctx-bar" role="img" aria-label={`Context window ${Math.round(m.fill * 100)}% full`}>
        <span className="ctx-seg" data-kind="system" style={{ width: seg(m.segments.system) }} />
        <span className="ctx-seg" data-kind="pinned" style={{ width: seg(m.segments.pinned) }} />
        <span className="ctx-seg" data-kind="conversation" style={{ width: seg(m.segments.conversation) }} />
        <span className="ctx-seg" data-kind="tool" style={{ width: seg(m.segments.tool) }} />
      </div>
      <ul className="legend mono tiny">
        <li data-kind="system">system rules {k(SYSTEM)}</li>
        <li data-kind="pinned">pinned state {k(PINNED)}</li>
        <li data-kind="conversation">conversation {k(CONVERSATION)}</li>
        <li data-kind="tool">tool output {k(m.tool)}</li>
      </ul>
      <Readouts>
        <Readout label="Window fill" value={`${Math.round(m.fill * 100)}%`} tone={m.fill > 0.7 ? 'bad' : m.fill > 0.5 ? 'warn' : 'ok'} sub={m.fill > 0.5 && !compaction ? 'compact at 50–70%' : undefined} />
        <Readout label="Rule adherence (simulated)" value={`${Math.round(m.adherence * 100)}%`} tone={m.adherence < 0.8 ? 'bad' : m.adherence < 0.9 ? 'warn' : 'ok'} />
        <Readout label="Tokens in context" value={k(m.used)} />
      </Readouts>
    </Demo>
  );
}
