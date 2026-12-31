import { Story } from './Story';
import { Count, MID, Note, Page, STAGE, isTight } from './kit';
import { END, STATIONS, STEPS, now } from './check-early';

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const pad = tight ? 26 : 56;
  const at = (i: number) => pad + (i / (STATIONS.length - 1)) * (w - pad * 2);
  const n = now(t);
  const fixing = t >= STEPS[3].at;
  const check = at(n.check);
  const s = tight ? 40 : 54;
  return (
    <>
      {STATIONS.map((name, i) => (
        <g key={name}>
          <text className="story-name" x={at(i)} y={STAGE.top - 14} textAnchor="middle">
            {name}
          </text>
          {i > 0 && <line x1={at(i - 1) + 14} x2={at(i) - 14} y1={MID - 14} y2={MID - 14} stroke="var(--edge)" strokeWidth={2} />}
          <circle cx={at(i)} cy={MID - 14} r={5} fill="var(--mid)" />
        </g>
      ))}
      <line x1={check} x2={check} y1={STAGE.top + 6} y2={STAGE.top + STAGE.box - 34} stroke={n.stopped ? 'var(--bad)' : fixing ? 'var(--ok)' : 'var(--ink)'} strokeWidth={6} strokeLinecap="round" />
      <Note x={check} y={STAGE.top + STAGE.box - 10} tone={n.stopped ? 'bad' : 'ink'}>
        {n.stopped ? 'stopped' : 'check'}
      </Note>
      <Page x={at(n.x)} y={MID - 14} s={s} fill={n.released && fixing ? 'var(--ok)' : 'var(--ink)'} lines />
      {n.wrong && <circle cx={at(n.x) + s * 0.34} cy={MID - 14 - s * 0.42} r={tight ? 7 : 9} fill="var(--bad)" stroke="var(--plate)" strokeWidth={2} />}
      {n.wrong && !n.stopped && (
        <Note x={at(n.x)} y={MID - 14 + s * 0.5 + 20} tone="bad">
          mistake
        </Note>
      )}
      <Count x={0} anchor="start" n={n.released ? 'Released' : 'Not out yet'} tone={n.released && fixing ? 'ok' : undefined} />
      <Count x={w} anchor="end" n={n.redone} after={n.redone === 1 ? 'step done twice' : 'steps done twice'} tone={n.redone > 1 ? 'bad' : fixing && n.redone ? 'ok' : undefined} />
    </>
  );
}

export function ShiftLeft() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="A change moves through write, review, test and release. With the check at the end, a mistake made at the start sends it all the way back and three steps are done twice. With the check moved left, right after writing, only one step is."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
