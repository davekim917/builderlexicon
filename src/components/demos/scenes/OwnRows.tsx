import { Story } from './Story';
import { moving } from './clock';
import { Box, Count, Head, MID, Note, STAGE, Traveller, isTight } from './kit';
import { END, MOVES, OWNERS, STEPS, now } from './own-rows';

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const bw = tight ? 92 : 160;
  const aw = tight ? 62 : 110;
  const ax = (w - aw) / 2;
  const rx = w - bw;
  const n = now(t);
  const fixing = t >= STEPS[3].at;
  const appH = 62;
  const appY = STAGE.top + 8;
  const low = STAGE.top + STAGE.box - 22;
  const at = { who: { x: bw - 12, y: appY + appH / 2 }, app: { x: w / 2, y: appY + appH / 2 }, table: { x: rx + 12, y: appY + appH / 2 }, under: { x: bw - 12, y: low }, back: { x: rx + 12, y: low } };
  const leak = n.who === 'Ben' && n.got.some((i) => OWNERS[i] !== 'Ben');
  const row = (x: number, width: number, k: number, owner: string, fill: string, dim: boolean) => (
    <g key={k} opacity={dim ? 0.35 : 1}>
      <rect x={x + 8} y={STAGE.top + 8 + k * 23} width={width - 16} height={19} rx={3} fill={fill} />
      <text className="story-sub" x={x + 16} y={STAGE.top + 22 + k * 23} style={{ fill: 'var(--plate)', fontWeight: 600 }}>
        {owner}
      </text>
    </g>
  );
  return (
    <>
      <Head x={0} anchor="start" name={n.who} sub={tight ? 'wants orders' : n.who === 'Ana' ? 'wants to see her orders' : 'wants to see everything'} />
      <Head x={w / 2} anchor="middle" name="App" sub={tight ? 'asks for you' : 'asks the database for you'} />
      <Head x={w} anchor="end" name="Database" sub={tight ? 'all orders' : 'everyone’s orders'} />
      <Box x={0} w={bw} tone={leak ? 'bad' : fixing && n.got.length ? 'ok' : undefined} />
      {n.got.map((i, k) => row(0, bw, k, `${OWNERS[i]}’s`, leak && OWNERS[i] !== 'Ben' ? 'var(--bad)' : fixing ? 'var(--ok)' : 'var(--ink)', false))}
      {!n.got.length && <Note x={bw / 2} y={MID + 5}>no orders yet</Note>}
      <Box x={ax} w={aw} y={appY} h={appH} />
      <Note x={w / 2} y={appY + appH / 2 - 4} tone="ink">
        rule:
      </Note>
      <Note x={w / 2} y={appY + appH / 2 + 14} tone="ink">
        {tight ? 'own rows' : 'own rows only'}
      </Note>
      <Box x={rx} w={bw} tone={n.rule ? 'ok' : undefined} />
      {OWNERS.map((o, k) => row(rx, bw, k, `${o}’s`, 'var(--fig)', n.picked && o !== n.who))}
      {n.rule && (
        <Note x={rx - 10} y={tight ? low - 44 : low - 38} anchor="end" tone="ok">
          {tight ? 'own rows only' : 'rule: your own rows only'}
        </Note>
      )}
      {n.who === 'Ben' && (
        <>
          <path d={`M${bw + 8} ${low}H${rx - 8}`} stroke="var(--mid)" strokeWidth={1.5} strokeDasharray="3 6" />
          <Note x={w / 2} y={low + 20}>around the app</Note>
        </>
      )}
      {moving(MOVES, t).map((m) => (
        <Traveller key={m.m.at} now={m} at={at} />
      ))}
      <Count x={0} anchor="start" n={n.got.length} after={n.got.length === 1 ? 'order handed over' : 'orders handed over'} tone={leak ? 'bad' : fixing && n.got.length === 2 ? 'ok' : undefined} />
      {leak && !tight && <Count x={w} anchor="end" n={n.got.filter((i) => OWNERS[i] !== 'Ben').length} after="belong to other people" tone="bad" />}
    </>
  );
}

export function OwnRows() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="An app shows Ana only her own orders. Ben goes around the app, asks the database for everything and gets everyone's orders. With a rule on the table itself, the same question gets him only his own two."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
