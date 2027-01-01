import { Story } from './Story';
import { moving } from './clock';
import { Box, Count, Head, MID, Note, STAGE, Traveller, isTight } from './kit';
import { END, MOVES, STEPS, now } from './real-address';

const H = 64;
const LOW = STAGE.top + STAGE.box - H;

const Key = ({ x, y, fill }: { x: number; y: number; fill: string }) => (
  <g fill="none" stroke={fill} strokeWidth={4} strokeLinecap="round">
    <circle cx={x - 12} cy={y} r={8} />
    <path d={`M${x - 4} ${y}h24M${x + 12} ${y}v8M${x + 20} ${y}v6`} />
  </g>
);

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const bw = tight ? 96 : 170;
  const rw = tight ? 112 : 190;
  const rx = w - rw;
  const n = now(t);
  const fixing = t >= STEPS[3].at;
  const stop = bw + (rx - bw) * 0.34;
  const at = { you: { x: bw - 14, y: MID }, bank: { x: rx + 14, y: STAGE.top + H / 2 }, fake: { x: rx + 14, y: LOW + H / 2 }, stop: { x: stop - 14, y: MID + 20 } };
  const site = (y: number, name: string, url: string, tone?: 'bad') => (
    <>
      <text className="story-name" x={rx + rw / 2} y={y + 26} textAnchor="middle">
        {name}
      </text>
      <Note x={rx + rw / 2} y={y + 46} tone={tone}>
        {url}
      </Note>
    </>
  );
  return (
    <>
      <Head x={0} anchor="start" name="You" sub={fixing ? (tight ? 'nothing to type' : 'a key on your phone') : 'a password'} />
      <Head x={w} anchor="end" name={t < STEPS[1].at ? 'Your bank' : 'Two pages'} sub={t < STEPS[1].at ? 'the real one' : tight ? 'both look alike' : 'they look the same'} />
      <Box x={0} w={bw} tone={n.refused ? 'ok' : undefined} />
      {fixing ? <Key x={bw / 2 - 2} y={MID - 12} fill={n.inside || n.refused ? 'var(--ok)' : 'var(--ink)'} /> : <text className="story-name" x={bw / 2} y={MID - 4} textAnchor="middle">••••••</text>}
      <Note x={bw / 2} y={MID + 28} tone={n.inside ? 'ok' : undefined}>
        {n.inside ? 'signed in' : fixing ? 'for bank.com' : 'password'}
      </Note>
      <Box x={rx} w={rw} h={H} tone={n.inside ? 'ok' : n.stolen === 'money' ? 'bad' : undefined} />
      {site(STAGE.top, 'Your bank', 'bank.com')}
      {t >= STEPS[1].at && (
        <>
          <Box x={rx} w={rw} y={LOW} h={H} tone={n.stolen !== 'nothing' ? 'bad' : undefined} />
          {site(LOW, n.stolen === 'nothing' ? 'Your bank?' : 'The thief', n.stolen === 'money' ? 'has your $900' : n.stolen === 'password' ? (tight ? 'has password' : 'has your password') : 'bamk.com', 'bad')}
        </>
      )}
      {n.refused && (
        <>
          <line x1={stop} x2={stop} y1={MID} y2={MID + 40} stroke="var(--ok)" strokeWidth={5} strokeLinecap="round" />
          <Note x={stop + 8} y={MID + 62} anchor={tight ? 'middle' : 'start'} tone="ok">
            {tight ? 'wrong address' : 'wrong address, no key'}
          </Note>
        </>
      )}
      {moving(MOVES, t).map((m) => (
        <Traveller key={m.m.at} now={m} at={at} />
      ))}
      <Count x={w} anchor="end" before={tight ? 'in the bank' : 'your money in the bank'} n={`$${n.balance}`} tone={n.balance ? (fixing && n.inside ? 'ok' : undefined) : 'bad'} />
    </>
  );
}

export function Passkey() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="You type your password into a page that only looks like your bank, and a thief uses it to empty your account. With a passkey, your phone holds a key that only works for the real address, so the fake page gets nothing and the real bank still opens."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
