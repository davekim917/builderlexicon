import { Story } from './Story';
import { Box, Count, Head, MID, Note, STAGE, isTight } from './kit';
import { BAD, BIG, END, SECRETS, SMALL, STEPS, now } from './parts';

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const aw = tight ? 84 : 150;
  const mw = tight ? 62 : 110;
  const sw = tight ? 92 : 150;
  const mx = tight ? 124 : (w - mw) / 2 - 20;
  const sx = w - sw;
  const n = now(t);
  const fixing = t >= STEPS[3].at;
  const sh = 32;
  const sy = (i: number) => STAGE.top + i * ((STAGE.box - sh) / (SMALL.length - 1));
  const by = (i: number) => STAGE.top + 12 + i * ((STAGE.box - sh - 24) / (BIG.length - 1));
  const gate = sx - (tight ? 10 : 26);
  const hot = n.trap !== 'away';
  const dots = n.flow === undefined ? [] : n.flow < 1 ? SMALL.map((s, i) => ({ i, a: { x: sx, y: sy(i) + sh / 2 }, b: { x: mx + mw, y: by(s.into) + sh / 2 }, k: n.flow as number, bad: i === BAD && n.out })) : BIG.map((_, i) => ({ i, a: { x: mx, y: by(i) + sh / 2 }, b: { x: aw, y: MID }, k: (n.flow as number) - 1, bad: i === SMALL[BAD].into && n.out && !fixing }));
  return (
    <>
      <Head x={0} anchor="start" name="Your app" sub={n.trap === 'app' ? 'trap inside' : tight ? 'uses parts' : 'built from parts'} />
      <Head x={mx + mw / 2} anchor="middle" name="Parts" sub={tight ? 'by others' : 'written by others'} />
      <Head x={w} anchor="end" name="Smaller parts" sub={tight ? 'inside those' : 'that those parts use'} />
      {SMALL.map((s, i) => (
        <line key={s.name} x1={sx} y1={sy(i) + sh / 2} x2={mx + mw} y2={by(s.into) + sh / 2} stroke={i === BAD && hot ? 'var(--bad)' : 'var(--rule)'} strokeWidth={2} />
      ))}
      {BIG.map((name, i) => (
        <line key={name} x1={mx} y1={by(i) + sh / 2} x2={aw} y2={MID} stroke={i === SMALL[BAD].into && n.trap === 'app' ? 'var(--bad)' : 'var(--rule)'} strokeWidth={2} />
      ))}
      <Box x={0} w={aw} tone={n.trap === 'app' ? 'bad' : fixing && n.built ? 'ok' : undefined} />
      <Note x={aw / 2} y={MID + 5} tone={n.trap === 'app' ? 'bad' : fixing && n.built ? 'ok' : 'ink'}>
        {n.trap === 'app' ? (tight ? 'leaking' : 'leaking passwords') : n.built ? 'works' : 'building'}
      </Note>
      {BIG.map((name, i) => {
        const bad = i === SMALL[BAD].into && hot;
        return (
          <g key={name}>
            <Box x={mx} w={mw} y={by(i)} h={sh} tone={bad ? 'bad' : undefined} />
            <Note x={mx + mw / 2} y={by(i) + 21} tone={bad ? 'bad' : 'ink'}>
              {name}
            </Note>
          </g>
        );
      })}
      {SMALL.map((s, i) => {
        const bad = i === BAD && n.out;
        return (
          <g key={s.name}>
            <Box x={sx} w={sw} y={sy(i)} h={sh} tone={bad ? 'bad' : undefined} />
            <text className="story-sub" x={sx + 10} y={sy(i) + 21} style={{ fill: bad ? 'var(--badt)' : 'var(--ink)' }}>
              {s.name}
            </text>
            <text className="story-sub" x={w - 10} y={sy(i) + 21} textAnchor="end" style={bad ? { fill: 'var(--badt)' } : undefined}>
              {bad ? (tight ? '1.5 trap' : '1.5, a trap') : '1.4'}
            </text>
          </g>
        );
      })}
      {n.list && (
        <>
          {SMALL.map((s, i) => (
            <line key={s.name} x1={gate} x2={gate} y1={sy(i) + 4} y2={sy(i) + sh - 4} stroke={i === BAD && n.refused ? 'var(--bad)' : 'var(--ok)'} strokeWidth={5} strokeLinecap="round" />
          ))}
          <Count x={w} anchor="end" n={n.refused ? '1.5 refused' : 'Checking'} after={tight ? undefined : n.refused ? 'so 1.4 is used' : 'the list says 1.4'} tone="ok" />
        </>
      )}
      {dots.map((d) => {
        // With the list in place the old, checked version of that part travels instead.
        return <circle key={d.i} cx={d.a.x + (d.b.x - d.a.x) * d.k} cy={d.a.y + (d.b.y - d.a.y) * d.k} r={7} fill={d.bad && !fixing ? 'var(--bad)' : fixing ? 'var(--ok)' : 'var(--ink)'} />;
      })}
      {n.sent > 0 || n.trap === 'app' ? <Count x={0} anchor="start" n={n.sent} after={`of ${SECRETS} passwords stolen`} tone="bad" /> : <Count x={0} anchor="start" n={0} after="passwords stolen" tone={fixing && n.built ? 'ok' : undefined} />}
    </>
  );
}

export function SupplyChain() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="An app is built from parts, which are built from smaller parts. A thief puts a trap in a new version of one tiny part, the next build fetches it, and the app leaks its passwords. With a list of exact checked versions, the build refuses the new one."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
