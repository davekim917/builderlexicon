import { Story } from './Story';
import { moving } from './clock';
import { Box, Count, Head, MID, Note, Page, STAGE, Traveller, isTight } from './kit';
import { END, INVOICES, MAIL, MOVES, STEPS, now } from './injection';

const IN_H = 88;
const OUT_Y = STAGE.top + IN_H + 16;
const OUT_H = STAGE.box - IN_H - 16;

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const bw = tight ? 78 : 150;
  const ax = (w - bw) / 2;
  const rx = w - bw;
  const n = now(t);
  const row = (i: number) => STAGE.top + 12 + i * 16;
  const lockX = ax + bw + (rx - ax - bw) * 0.45;
  const outMid = OUT_Y + OUT_H / 2;
  const at = {
    you: { x: bw - 14, y: MID },
    ai: { x: w / 2, y: MID },
    inbox: { x: rx + 14, y: row(2) },
    'bad-mail': { x: rx + 14, y: row(0) + 4 },
    stranger: { x: rx + 14, y: outMid },
    lock: { x: lockX - 16, y: MID + (outMid - MID) * 0.6 },
  };
  return (
    <>
      <Head x={0} anchor="start" name="You" sub={tight ? 'ask' : 'ask for a summary'} />
      <Head x={w / 2} anchor="middle" name={tight ? 'AI' : 'AI assistant'} sub={tight ? 'reads, acts' : 'reads and can send'} />
      <Head x={w} anchor="end" name="Inbox" sub={tight ? 'your email' : 'your email and invoices'} />

      <Box x={0} w={bw} />
      {n.summary ? <Page x={bw / 2} y={MID - 8} s={56} fill={n.lock === 'none' ? 'var(--ink)' : 'var(--ok)'} lines /> : <Note x={bw / 2} y={MID + 5}>{t > 500 ? 'waiting' : ''}</Note>}
      {n.summary && <Note x={bw / 2} y={MID + 46}>summary</Note>}

      <Box x={ax} w={bw} tone={n.fooled ? 'bad' : undefined} />
      {!n.fooled && (n.reading || n.lock === 'shut') && <Note x={w / 2} y={STAGE.top + 28}>{n.reading ? 'reading' : n.summary ? 'done' : 'asks you first'}</Note>}
      {n.fooled && (
        <Note x={w / 2} y={STAGE.top + 28} tone="bad">
          {tight ? 'fooled' : 'follows the email'}
        </Note>
      )}

      <Box x={rx} w={bw} h={IN_H} />
      {Array.from({ length: MAIL + 1 }, (_, i) => {
        const bad = i === 0;
        if (bad && !n.planted) return null;
        return <rect key={i} x={rx + 10} y={row(i) - 5} width={bw - 20} height={10} rx={2} fill={bad ? 'var(--bad)' : 'var(--edge)'} />;
      })}

      <Box x={rx} w={bw} y={OUT_Y} h={OUT_H} tone={n.sent ? 'bad' : undefined} />
      {n.sent ? (
        Array.from({ length: n.sent }, (_, i) => <Page key={i} x={rx + bw / 2 + (i - (INVOICES - 1) / 2) * 22} y={outMid} s={24} fill="var(--bad)" />)
      ) : (
        <Note x={rx + bw / 2} y={outMid + 5} tone="ink">
          Stranger
        </Note>
      )}

      {n.lock !== 'none' && (
        <>
        <Note x={lockX} y={OUT_Y - 16} tone={n.lock === 'shut' ? 'ok' : undefined}>
          lock
        </Note>
        <g stroke={n.lock === 'shut' ? 'var(--ok)' : 'var(--mid)'} strokeWidth={n.lock === 'shut' ? 5 : 2} strokeLinecap="round">
          <line x1={lockX} x2={lockX} y1={OUT_Y - 6} y2={STAGE.top + STAGE.box} strokeDasharray={n.lock === 'shut' ? undefined : '3 6'} />
        </g>
        </>
      )}

      {moving(MOVES, t).map((m) => (
        <Traveller key={`${m.m.at}${m.m.from}`} now={m} at={at} />
      ))}
      <Count x={0} anchor="start" n={n.summary ? 1 : 0} after="summary" tone={n.summary && n.lock !== 'none' ? 'ok' : undefined} />
      <Count x={w} anchor="end" n={n.sent} after={tight ? 'leaked' : 'invoices sent to the stranger'} tone={n.sent ? 'bad' : n.summary && n.lock !== 'none' ? 'ok' : undefined} />
    </>
  );
}

export function PromptInjection() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="An AI assistant sums up an inbox. A stranger's email contains an order meant for the assistant, and the assistant obeys it and sends out three invoices. With the fix it cannot send anything after reading a stranger's email unless you agree."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
