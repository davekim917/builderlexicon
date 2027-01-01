import { Story } from './Story';
import { Box, Count, Head, MID, Note, STAGE, isTight } from './kit';
import { END, JOBS, ROOM, STEPS, now } from './squeeze';

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const lw = tight ? Math.min(124, w * 0.36) : 210;
  const fixing = t >= STEPS[3].at;
  const fw = tight ? Math.min(78, w * 0.22) : 130;
  const mx = tight ? lw + 14 : lw + 70;
  const mw = fixing ? w - mx - fw - (tight ? 14 : 60) : w - mx;
  const fx = w - fw;
  const n = now(t);
  const forgot = t >= STEPS[2].at && !fixing;
  const row = (i: number) => STAGE.top + 10 + i * 27;
  // The blocks shrink into one note at the top of the memory.
  const q = n.squeezed;
  const note = 26;
  const bh = (STAGE.box - 16) / ROOM;
  const full = n.blocks >= ROOM && q === 0;
  return (
    <>
      <Head x={0} anchor="start" name={tight ? 'The agent' : 'What the agent knows'} sub={tight ? 'five jobs' : 'five jobs, one after the other'} />
      <Head x={mx} anchor="start" name={tight ? 'Memory' : 'Its memory'} sub={full ? 'full' : tight ? 'limited' : 'has limited room'} />
      {fixing && <Head x={w} anchor="end" name="File" sub="outside" />}
      <Box x={0} w={lw} tone={n.twice ? 'bad' : undefined} />
      {Array.from({ length: JOBS }, (_, i) => {
        const done = n.ticks[i];
        const here = n.on === i;
        const again = forgot && (done || here) && i < 3;
        return (
          <g key={i}>
            <rect x={12} y={row(i)} width={18} height={18} rx={4} fill={done ? (again ? 'var(--bad)' : fixing ? 'var(--ok)' : 'var(--ink)') : 'none'} stroke={done ? 'none' : here ? 'var(--ink)' : 'var(--mid)'} strokeWidth={1.5} />
            {done && <path d={`M16 ${row(i) + 9.5}l4 4 7-8`} fill="none" stroke="var(--plate)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />}
            <text className="story-sub" x={40} y={row(i) + 14} style={{ fill: here ? 'var(--ink)' : undefined, fontWeight: here ? 600 : undefined }}>
              Job {i + 1}
              {here ? (again ? ' again' : tight ? ' now' : ', working') : again ? ' again' : ''}
            </text>
          </g>
        );
      })}
      <rect x={mx} y={STAGE.top} width={mw} height={STAGE.box} rx={6} fill="none" stroke={full ? 'var(--bad)' : 'var(--mid)'} strokeWidth={full ? 2 : 1} strokeDasharray={full ? undefined : '4 5'} />
      {q < 1 &&
        Array.from({ length: q > 0 ? ROOM : n.blocks }, (_, i) => {
          const y = STAGE.top + 8 + i * bh;
          const to = STAGE.top + 8 + (i * note) / ROOM;
          return <rect key={i} x={mx + 8} y={y + (to - y) * q} width={mw - 16} height={Math.max(2, (bh - 4) * (1 - q * 0.8))} rx={2} fill="var(--fig)" fillOpacity={0.85} />;
        })}
      {q >= 1 && (
        <>
          <rect x={mx + 8} y={STAGE.top + 8} width={mw - 16} height={note} rx={4} fill="var(--warnt)" />
          <text className="story-sub" x={mx + mw / 2} y={STAGE.top + 26} textAnchor="middle" style={{ fill: 'var(--plate)', fontWeight: 600 }}>
            {mw < 110 ? 'note' : 'short note'}
          </text>
          {Array.from({ length: n.blocks - 1 }, (_, i) => (
            <rect key={i} x={mx + 8} y={STAGE.top + 12 + note + i * bh} width={mw - 16} height={bh - 4} rx={2} fill="var(--fig)" fillOpacity={0.85} />
          ))}
          {!fixing && n.blocks < 4 && (
            <Note x={mx + mw / 2} y={MID + 34} tone="bad">
              {tight ? 'done jobs: not in it' : 'says nothing about finished jobs'}
            </Note>
          )}
        </>
      )}
      {n.file !== undefined && (
        <>
          <Box x={fx} w={fw} tone="ok" />
          {Array.from({ length: n.file }, (_, i) => (
            <text key={i} className="story-sub" x={fx + 12} y={row(i) + 14} style={{ fill: 'var(--okt)' }}>
              {i + 1} done
            </text>
          ))}
          {n.reads && <path d={`M${fx - 4} ${STAGE.top + STAGE.box + 12}H${lw / 2}V${STAGE.top + STAGE.box + 3}`} fill="none" stroke="var(--ok)" strokeWidth={3} strokeLinecap="round" />}
        </>
      )}
      <Count x={0} anchor="start" n={n.twice} after={n.twice === 1 ? 'job done twice' : 'jobs done twice'} tone={n.twice ? 'bad' : fixing && n.ticks[3] ? 'ok' : undefined} />
    </>
  );
}

export function Compaction() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="An AI agent finishes three of five jobs and its memory fills up. It squeezes the memory into a short note that leaves out which jobs are done, so it does all three again. With the finished jobs kept in a file outside the memory, it reads the file and goes on with job four."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
