import { Story } from './Story';
import { Count, Head, Note, STAGE, isTight } from './kit';
import { BEFORE, END, MESSAGES, STEPS, cents, now, type Block } from './prefix';

const usd = (c: number) => `$${(c / 100).toFixed(2)}`;

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const n = now(t);
  const most = 11;
  const gap = tight ? 3 : 6;
  const bw = (w - gap * (most - 1)) / most;
  const row = (blocks: readonly Block[], y: number, h: number, read: number, past: boolean) =>
    blocks.map((b, i) => {
      const seen = past || i < read;
      const x = i * (bw + gap);
      const fill = b.kind === 'time' ? 'var(--warnt)' : b.kind === 'ask' ? 'var(--steel)' : 'var(--ink)';
      const mark = b.kind === 'rule' ? '' : b.kind === 'time' ? (tight ? '' : 'time') : tight ? '?' : 'ask';
      return (
        <g key={i} opacity={past ? 0.55 : 1}>
          <rect x={x} y={y} width={bw} height={h} rx={4} fill={b.saved && seen ? 'none' : fill} fillOpacity={seen ? 1 : 0.28} stroke={b.saved && seen ? 'var(--ok)' : 'none'} strokeWidth={2} />
          {mark && (
            <text className="story-sub" x={x + bw / 2} y={y + h / 2 + 5} textAnchor="middle" style={{ fill: seen ? 'var(--plate)' : 'var(--ink)', fontWeight: 600 }}>
              {mark}
            </text>
          )}
          {b.kind === 'time' && tight && <path d={`M${x + bw / 2 - 8} ${y + h / 2}a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M${x + bw / 2} ${y + h / 2 - 4}v4h3.5`} fill="none" stroke="var(--plate)" strokeWidth={2} strokeLinecap="round" />}
          {!past && seen && (
            <Note x={x + bw / 2} y={y + h + 18} tone={b.saved ? 'ok' : undefined}>
              {b.saved ? '1¢' : '10¢'}
            </Note>
          )}
        </g>
      );
    });
  const y = n.message ? STAGE.top + 66 : STAGE.top + 30;
  const all = n.read === MESSAGES[n.message].length;
  const before = BEFORE[n.message];
  const first = cents(MESSAGES[0]);
  const tone = !all || !n.message ? undefined : n.cost < first ? 'ok' : 'bad';
  return (
    <>
      <Head x={0} anchor="start" name={n.message ? 'Last message' : 'Your message'} sub={n.message === 3 ? (tight ? 'time already at the end' : 'this one already had the time at the end') : tight ? 'white = instructions, ? = question' : 'white blocks are your instructions, “ask” is your question'} />
      {before && (
        <>
          {row(before.map((kind) => ({ kind, saved: false })), STAGE.top - 12, 30, 0, true)}
          <text className="story-name" x={0} y={STAGE.top + 52}>
            This message
          </text>
          <Note x={w} y={STAGE.top + 52} anchor="end" tone={n.message === 2 ? 'bad' : 'ok'}>
            {n.message === 2 ? (tight ? 'differs from block 1' : 'different from the very first block') : tight ? 'same start' : 'starts the same as the last one'}
          </Note>
        </>
      )}
      {row(MESSAGES[n.message], y, n.message ? 54 : 70, n.read, false)}
      <Count x={0} anchor="start" n={usd(n.cost)} after="for this message" tone={tone} />
      {all && n.message > 0 && !tight && <Count x={w} anchor="end" n={n.message === 2 ? 'Nothing saved' : 'Saved'} tone={tone} />}
    </>
  );
}

export function PromptCache() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="A message to an AI is ten blocks that cost 10 cents each. When the next one starts the same way, the saved blocks cost 1 cent each. Putting the time at the top makes every block cost full price again, and moving it to the end brings the saving back."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
