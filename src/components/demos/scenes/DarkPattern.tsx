import { Story } from './Story';
import { Count, Head, Note, STAGE, isTight } from './kit';
import { END, SCREENS, STEPS, now } from './maze';

/** What the big button and the small grey line say on each screen of the maze. */
const ASKS = [
  ['Keep plan', 'cancel'],
  ['Stay', 'go on'],
  ['Get 10% off', 'no thanks'],
  ['Pause it', 'skip'],
  ['Talk to us', 'skip'],
  ['Confirm', 'end plan'],
] as const;

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const n = now(t);
  const maze = t >= STEPS[1].at && t < STEPS[3].at;
  const fixing = t >= STEPS[3].at;
  // On a phone the screens run in two rows of three.
  const cols = tight ? 3 : SCREENS;
  const gap = tight ? 10 : 14;
  const sw = tight ? (w - gap * 2) / 3 : Math.min(118, (w - gap * (SCREENS - 1)) / SCREENS);
  const sh = tight ? 70 : STAGE.box;
  const one = tight ? 150 : 210;
  const spot = (i: number) => ({ x: (i % cols) * (sw + gap), y: STAGE.top + Math.floor(i / cols) * (sh + gap) });
  const at = (p: number) => {
    const a = spot(Math.floor(p));
    const b = spot(Math.min(SCREENS - 1, Math.ceil(p)));
    const k = p - Math.floor(p);
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  };
  const btn = tight ? 24 : 34;
  const lineY = tight ? 58 : 124;
  const btnY = tight ? 14 : 62;
  const f = maze ? at(n.finger) : { x: (w - one) / 2, y: STAGE.top };
  const fx = Math.min(w - 14, f.x + (maze ? sw * 0.88 : one * 0.86));
  const fy = f.y + (maze ? (n.big ? btnY + btn * 0.7 : lineY) : 97);
  const fooled = maze && n.paid > 10;
  return (
    <>
      <Head x={0} anchor="start" name={maze || fixing ? 'Cancel your plan' : 'Join'} sub={maze ? (tight ? 'big button = stay' : 'the big button never cancels') : fixing ? 'the button does what it says' : 'one screen'} />
      <Head x={w} anchor="end" name="Your plan" sub={n.plan === 'none' ? 'none yet' : n.plan === 'on' ? '$10 a month' : 'cancelled'} />
      {maze ? (
        ASKS.slice(0, n.shown).map(([big, small], i) => {
          const p = spot(i);
          const here = Math.round(n.finger) === i;
          return (
            <g key={big} opacity={here ? 1 : 0.5}>
              <rect x={p.x} y={p.y} width={sw} height={sh} rx={6} fill="var(--lift)" stroke={here ? (fooled ? 'var(--bad)' : 'var(--mid)') : 'none'} strokeWidth={2} />
              {!tight && [0, 1].map((l) => <rect key={l} x={p.x + 12} y={p.y + 18 + l * 14} width={(sw - 24) * (l ? 0.6 : 1)} height={6} rx={2} fill="var(--edge)" fillOpacity={0.6} />)}
              <rect x={p.x + 8} y={p.y + btnY} width={sw - 16} height={btn} rx={5} fill={here && fooled ? 'var(--bad)' : 'var(--ink)'} />
              <text className="story-sub" x={p.x + sw / 2} y={p.y + btnY + btn / 2 + 5} textAnchor="middle" style={{ fill: 'var(--plate)', fontWeight: 600 }}>
                {big}
              </text>
              <Note x={p.x + sw / 2} y={p.y + lineY}>{small}</Note>
            </g>
          );
        })
      ) : (
        <>
          <rect x={(w - one) / 2} y={STAGE.top} width={one} height={STAGE.box} rx={6} fill="var(--lift)" stroke={n.plan === 'cancelled' ? 'var(--ok)' : 'none'} strokeWidth={2} />
          {[0, 1].map((l) => (
            <rect key={l} x={(w - one) / 2 + 20} y={STAGE.top + 24 + l * 16} width={(one - 40) * (l ? 0.6 : 1)} height={7} rx={2} fill="var(--edge)" fillOpacity={0.6} />
          ))}
          <rect x={(w - one) / 2 + 20} y={STAGE.top + 74} width={one - 40} height={40} rx={5} fill={n.plan === 'cancelled' ? 'var(--ok)' : 'var(--ink)'} />
          <text className="story-sub" x={w / 2} y={STAGE.top + 99} textAnchor="middle" style={{ fill: 'var(--plate)', fontWeight: 600 }}>
            {fixing ? (n.plan === 'cancelled' ? 'Cancelled' : 'Cancel plan') : n.plan === 'on' ? 'You’re in' : 'Join'}
          </text>
        </>
      )}
      <circle cx={fx} cy={fy} r={n.tapped ? 13 : 9} fill="var(--warnt)" fillOpacity={n.tapped ? 0.55 : 0.9} stroke="var(--plate)" strokeWidth={2} />
      <Count x={0} anchor="start" n={n.taps} after={`${n.taps === 1 ? 'tap' : 'taps'} ${maze || fixing ? 'to leave' : 'to join'}`} tone={fixing && n.taps ? 'ok' : maze && n.taps > 2 ? 'bad' : undefined} />
      <Count x={w} anchor="end" before={tight ? 'paid' : 'you have paid'} n={`$${n.paid}`} tone={n.paid > 10 ? 'bad' : n.plan === 'cancelled' ? 'ok' : undefined} />
    </>
  );
}

export function DarkPattern() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="Joining a plan takes one tap. Leaving takes six screens where the big button always means stay, and the last one keeps the plan and charges another $10. With the fix, leaving takes one tap too."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
