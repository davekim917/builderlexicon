import { Story } from './Story';
import { ease } from './clock';
import { Box, Head, Note, STAGE, isTight } from './kit';
import { APPS, END, SLOTS, STEPS, TOKENS, TRIP, now } from './own-share';

const LANE = STAGE.box / 3;

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const aw = tight ? 84 : 150;
  const sw = tight ? 96 : 150;
  const sx = w - sw;
  const n = now(t);
  const mid = (aw + sx) / 2;
  const y = (i: number) => STAGE.top + LANE * i + LANE / 2;
  const wild = t >= STEPS[1].at + 700;
  const fill = (app: number) => (app === 1 && wild ? 'var(--bad)' : 'var(--ink)');
  const full = n.slots.every((s) => s !== undefined);
  const cell = (sw - 20) / 3;
  return (
    <>
      <Head x={0} anchor="start" name="Three apps" sub={tight ? 'each asking' : 'each sending requests'} />
      {n.tokens && <Head x={mid} anchor="middle" name="Tokens" sub={tight ? 'refill slowly' : 'one per request, refill slowly'} />}
      <Head x={w} anchor="end" name="Server" sub={tight ? `${SLOTS} at a time` : `works on ${SLOTS} at a time`} />
      {APPS.map((name, i) => {
        const f = n.last[i];
        const bad = f === 'full';
        return (
          <g key={name}>
            <Box x={0} w={aw} y={STAGE.top + LANE * i + 3} h={LANE - 6} tone={bad && i !== 1 ? 'bad' : f === 'served' && n.tokens && i !== 1 ? 'ok' : undefined} />
            <text className="story-name" x={10} y={y(i) - 2}>
              {name}
            </text>
            <Note x={10} y={y(i) + 16} anchor="start" tone={bad && i !== 1 ? 'bad' : f === 'served' && n.tokens && i !== 1 ? 'ok' : undefined}>
              {i === 1 && wild ? (n.tokens && f !== 'served' ? 'has to wait' : tight ? 'won’t stop' : 'asks non-stop') : f === undefined ? 'asking' : bad ? 'turned away' : 'answered'}
            </Note>
          </g>
        );
      })}
      {n.tokens?.map((k, i) => (
        <g key={i}>
          {Array.from({ length: TOKENS }, (_, c) => (
            <circle key={c} cx={mid + (c - (TOKENS - 1) / 2) * (tight ? 15 : 20)} cy={y(i) + 14} r={tight ? 5 : 6} fill={c < k ? 'var(--warnt)' : 'none'} stroke={c < k ? 'none' : 'var(--mid)'} strokeWidth={1.5} />
          ))}
        </g>
      ))}
      <Box x={sx} w={sw} tone={full ? 'bad' : undefined} />
      {n.slots.map((s, i) => (
        <rect key={i} x={sx + 10 + (i % 3) * cell + 3} y={STAGE.top + 10 + Math.floor(i / 3) * 33 + 2} width={cell - 6} height={27} rx={3} fill={s === undefined ? 'none' : fill(s)} stroke={s === undefined ? 'var(--mid)' : 'none'} strokeDasharray="3 4" />
      ))}
      {n.travelling.map((j) => {
        const k = ease((t - j.at) / TRIP);
        return <circle key={`${j.app}${j.at}`} cx={aw + (sx - aw) * k} cy={y(j.app) - (n.tokens ? 6 : 0)} r={j.app === 1 && wild ? 5 : 6} fill={fill(j.app)} />;
      })}
      <text className="story-count" x={w} y={STAGE.h - 14} textAnchor="end" style={full ? { fill: 'var(--badt)' } : n.tokens ? { fill: 'var(--okt)' } : undefined}>
        {full ? 'Full' : 'Room left'}
      </text>
    </>
  );
}

export function RateLimit() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="Three apps share a server. One of them starts asking without stopping and fills it, so the other two are turned away. With a few tokens for each app, the busy one has to wait when it runs out and the other two are answered."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
