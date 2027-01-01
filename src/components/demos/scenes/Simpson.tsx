import { Story } from './Story';
import { Count, Head, Note, STAGE, isTight } from './kit';
import { END, FAIR, STEPS, TEST, now, rate, sold, type Device, type PageName } from './split';

const ROWS = 10;

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const n = now(t);
  const data = n.fair ? FAIR : TEST;
  const gap = tight ? 22 : 56;
  const pw = (w - gap) / 2;
  const split = tight ? 14 : 30;
  const top = STAGE.top + 2;
  const gh = 112;
  const dy = gh / ROWS;
  const dx = (pw - split) / 10;
  const r = tight ? 4.2 : 5;
  const better = sold(data, 'new') > sold(data, 'old');
  const side = (p: PageName, x0: number) => {
    const comp = data[p].computer.n;
    const groups: { d: Device; from: number; cols: number }[] = [
      { d: 'computer', from: 0, cols: comp / ROWS },
      { d: 'phone', from: comp, cols: (100 - comp) / ROWS },
    ];
    return (
      <g key={p}>
        {groups.map(({ d, from, cols }) => {
          const g = data[p][d];
          const gx = x0 + (d === 'phone' ? (comp / ROWS) * dx + split * n.apart : 0);
          const mid = gx + (cols * dx) / 2;
          const wins = p === 'new';
          return (
            <g key={d}>
              {n.apart > 0.5 && n.why && p === 'new' && d === 'phone' && <rect x={gx - 5} y={top - 5} width={Math.min(cols * dx + 6, w - gx + 4)} height={gh + 8} rx={6} fill="none" stroke="var(--warnt)" strokeWidth={2} />}
              {Array.from({ length: g.n }, (_, i) => {
                if (from + i >= n.shown) return null;
                const buys = n.bought && i < g.buy;
                // Filled from the bottom up, so each group reads as a level.
                const c = i % cols;
                const row = ROWS - 1 - Math.floor(i / cols);
                return <circle key={i} cx={gx + c * dx + dx / 2} cy={top + row * dy + dy / 2} r={r} fill={buys ? 'var(--ok)' : 'none'} stroke={buys ? 'none' : 'var(--mid)'} strokeWidth={1.4} />;
              })}
              {n.apart > 0.5 && (
                <Note x={mid} y={top + gh + 20}>
                  {g.n} {tight ? (d === 'phone' ? 'ph.' : 'pc') : d === 'phone' ? 'phones' : 'computers'}
                </Note>
              )}
              {n.rates && (
                <text className="story-name" x={mid} y={top + gh + 40} textAnchor="middle" style={{ fill: wins ? 'var(--okt)' : 'var(--ink)' }}>
                  {rate(data, p, d)}%{tight ? '' : ' buy'}
                </text>
              )}
            </g>
          );
        })}
      </g>
    );
  };
  const tone = (p: PageName) => (!n.bought ? undefined : n.fair ? (p === 'new' ? 'ok' : undefined) : p === 'new' ? 'bad' : undefined);
  return (
    <>
      <Head x={0} anchor="start" name="Old page" sub={tight ? 'green = bought' : n.fair ? '100 people, half on phones' : '100 people, green ones bought'} />
      <Head x={pw + gap} anchor="start" name="New page" sub={n.why ? (tight ? '80 of 100 on phones' : '80 of its 100 people were on phones') : tight ? 'green = bought' : n.fair ? '100 people, half on phones' : '100 people, green ones bought'} />
      {side('old', 0)}
      {side('new', pw + gap)}
      {n.bought && (
        <>
          <Count x={0} anchor="start" n={sold(data, 'old')} after={tight ? 'bought' : 'bought in all'} tone={tone('old')} />
          <Count x={pw + gap} anchor="start" n={sold(data, 'new')} after={better ? (tight ? 'bought: better' : 'bought in all: better') : tight ? 'bought: worse' : 'bought in all: worse'} tone={tone('new')} />
        </>
      )}
    </>
  );
}

export function Simpson() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="An old page sells to 42 of 100 people and a new page to 28. Split by device, the new page sells better on computers and on phones. It lost overall because it was mostly shown on phones, where few people buy. With the same mix of devices for both, the new page wins 40 to 30."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
