import { Story } from './Story';
import { moving } from './clock';
import { Box, Count, Head, MID, STAGE, Traveller, isTight } from './kit';
import { END, MOVES, ROWS, STEPS, now } from './n-plus-one';

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const pw = tight ? 150 : 300;
  const dw = tight ? 74 : 148;
  const n = now(t);
  const fixing = t >= STEPS[3].at;
  const many = n.trips > 4;
  const rh = STAGE.box / ROWS;
  const line = (i: number) => STAGE.top + i * rh + rh / 2;
  // A name lands on the row it is for.
  const target = !fixing && n.listed && t >= STEPS[1].at ? line(Math.min(n.named, ROWS - 1)) : MID;
  const at = { page: { x: pw + 8, y: target }, db: { x: w - dw + 14, y: MID } };
  return (
    <>
      <Head x={0} anchor="start" name="The page" sub={tight ? 'order, customer' : 'each row: an order and its customer'} />
      <Head x={w} anchor="end" name="Database" sub={tight ? 'has it all' : 'has the orders and the names'} />
      {Array.from({ length: ROWS }, (_, i) => {
        const has = i < n.named;
        return (
          <g key={i}>
            <rect x={0} y={line(i) - 4} width={pw * 0.5 - 6} height={8} rx={2} fill={n.listed ? 'var(--ink)' : 'var(--edge)'} fillOpacity={n.listed ? 1 : 0.35} />
            <rect
              x={pw * 0.5}
              y={line(i) - 4}
              width={pw * 0.5 - 6}
              height={8}
              rx={2}
              fill={has ? (fixing ? 'var(--ok)' : 'var(--ink)') : 'none'}
              stroke={has || !n.listed ? 'none' : 'var(--mid)'}
              strokeDasharray="3 3"
            />
          </g>
        );
      })}
      <Box x={w - dw} w={dw} tone={many ? 'bad' : undefined} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={w - dw + 28} y={STAGE.top + 28 + i * 34} width={dw - 42} height={24} rx={3} fill="var(--edge)" fillOpacity={0.5} />
      ))}
      {moving(MOVES, t).map((m) => (
        <Traveller key={m.m.at} now={m} at={at} />
      ))}
      <Count x={0} anchor="start" n={n.named} after={tight ? `of ${ROWS} names` : `of ${ROWS} names filled in`} tone={fixing && n.named ? 'ok' : undefined} />
      <Count x={w} anchor="end" n={n.trips} after={n.trips === 1 ? 'trip' : 'trips'} tone={many ? 'bad' : fixing && n.named ? 'ok' : undefined} />
    </>
  );
}

export function NPlusOne() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about={`A page of ${ROWS} orders fetches the list in one trip to the database, then makes one more trip for every customer's name, ${ROWS + 1} in all. Fetching every name in one go makes it two trips.`}
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
