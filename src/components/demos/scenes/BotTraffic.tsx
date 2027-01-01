import { Story } from './Story';
import { BUYS, COLS, END, IS_PERSON, RANK, ROWS, STEPS, now } from './bots';
import { Count, Head, Note, STAGE, isTight } from './kit';

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const n = now(t);
  const known = t >= STEPS[3].at + 700;
  const r = tight ? 4.5 : 5.5;
  const gapY = STAGE.box / ROWS;
  const mix = (i: number) => ({ x: r + 2 + (i % COLS) * ((w - 2 * r - 4) / (COLS - 1)), y: STAGE.top + gapY / 2 + Math.floor(i / COLS) * gapY });
  // Sorted: people in four columns on the left, bots in sixteen on the right.
  const step = (w - (tight ? 34 : 70)) / COLS;
  const sorted = (i: number) => {
    const p = IS_PERSON[i];
    const c = Math.floor(RANK[i] / ROWS);
    return { x: p ? r + 2 + c * step : w - r - 2 - (15 - c) * step, y: STAGE.top + gapY / 2 + (RANK[i] % ROWS) * gapY };
  };
  const rate = n.sales < 4 ? '' : `1 in ${Math.round(n.counted / n.sales)}`;
  return (
    <>
      <Head x={0} anchor="start" name={n.aside > 0.5 ? 'People' : 'Visits to your shop'} sub={n.aside > 0.5 ? 'green ones buy' : tight ? 'green ones buy' : 'each dot is a visit, green ones buy'} />
      {n.aside > 0.5 && <Head x={w} anchor="end" name="Bots" sub={tight ? 'not counted' : 'programs, set aside and not counted'} />}
      {IS_PERSON.map((person, i) => {
        if (person ? RANK[i] >= n.people : RANK[i] >= n.bots) return null;
        const a = mix(i);
        const b = sorted(i);
        const x = a.x + (b.x - a.x) * n.aside;
        const y = a.y + (b.y - a.y) * n.aside;
        if (!person && known) return <rect key={i} x={x - r + 0.5} y={y - r + 0.5} width={2 * r - 1} height={2 * r - 1} fill="none" stroke="var(--mid)" strokeWidth={1.5} />;
        const buys = person && BUYS.has(RANK[i]) && [...BUYS].indexOf(RANK[i]) < n.sales;
        return <circle key={i} cx={x} cy={y} r={buys ? r + 1.5 : r} fill={buys ? 'var(--ok)' : 'var(--ink)'} fillOpacity={buys ? 1 : 0.75} />;
      })}
      {n.people === 0 && <Note x={w / 2} y={STAGE.top + STAGE.box / 2}>opening</Note>}
      <Count x={0} anchor="start" n={n.counted} after={n.aside > 0.5 ? 'people' : 'visits'} tone={n.aside > 0.5 ? 'ok' : undefined} />
      {rate && <Count x={w} anchor="end" n={rate} after="buys" tone={n.aside > 0.5 ? 'ok' : t >= STEPS[2].at && n.counted > 100 ? 'bad' : undefined} />}
    </>
  );
}

export function BotTraffic() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="A shop has 40 visitors and 4 sales. The next day it has 200 visits and still 4 sales, so it looks as if something broke. Most of the visits were bots. With the bots set aside, one in ten people buys, as before."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
