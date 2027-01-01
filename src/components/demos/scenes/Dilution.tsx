import { Story } from './Story';
import { Count, Head, Note, STAGE, isTight } from './kit';
import { DEALS, END, ROUND, STEPS, keep, now, share } from './promises';

const NAMES = ['Investor 1', 'Investor 2', 'Investor 3'] as const;
const BAR = 54;

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const n = now(t);
  const px = w / 100;
  const you = n.ahead ? keep(n.signed) : share(n);
  const billed = t >= STEPS[2].at && !n.ahead;
  const after = 1 - (ROUND / 100) * n.round;
  const top = STAGE.top - 6;
  let x = you * px;
  const ticketY = top + BAR + 30;
  const tw = (w - (tight ? 12 : 28)) / 3;
  const label = (cx: number, width: number, text: string, fill = 'var(--plate)') =>
    width > 26 && (
      <text className="story-sub" x={cx} y={top + BAR / 2 + 5} textAnchor="middle" style={{ fill, fontWeight: 600 }}>
        {text}
      </text>
    );
  return (
    <>
      <Head x={0} anchor="start" name="The company" sub={n.ahead ? (tight ? 'after the big round' : 'what it would look like after the big round') : tight ? 'who owns it' : 'the bar is 100% of it: who owns what'} />
      <rect x={0} y={top} width={Math.max(0, you * px - 2)} height={BAR} rx={5} fill={n.ahead ? 'var(--ok)' : 'var(--ink)'} />
      {label((you * px) / 2, you * px, `You ${Math.round(you)}%`)}
      {n.ahead && (
        <>
          {n.signed > 0 && <rect x={you * px + 1} y={top + 1} width={(100 - ROUND - you) * px - 3} height={BAR - 2} rx={4} fill="none" stroke="var(--mid)" strokeWidth={1.5} strokeDasharray="5 5" />}
          {label((you + 100 - ROUND) * 0.5 * px, (100 - ROUND - you) * px, tight || n.signed < 2 ? '' : 'promised', 'var(--mute)')}
          <rect x={(100 - ROUND) * px + 1} y={top + 1} width={ROUND * px - 2} height={BAR - 2} rx={4} fill="none" stroke="var(--mid)" strokeWidth={1.5} strokeDasharray="5 5" />
          {label((100 - ROUND / 2) * px, ROUND * px, tight ? 'big' : 'big investor', 'var(--mute)')}
        </>
      )}
      {n.turned > 0 &&
        DEALS.slice(0, n.signed).map((d, i) => {
          const ww = d * n.turned * after * px;
          const at = x;
          x += ww;
          return (
            <g key={i}>
              <rect x={at} y={top} width={Math.max(0, ww - 2)} height={BAR} rx={4} fill="var(--bad)" fillOpacity={0.9} />
              {n.round >= 1 && label(at + ww / 2 - 1, ww, tight ? `${Math.round(d * after)}` : `${Math.round(d * after)}%`, 'var(--paper)')}
            </g>
          );
        })}
      {n.round > 0 && (
        <>
          <rect x={x} y={top} width={Math.max(0, ROUND * n.round * px)} height={BAR} rx={4} fill="var(--warnt)" />
          {n.round >= 1 && label(x + (ROUND * px) / 2, ROUND * px, tight ? 'big' : 'Big investor 20%')}
        </>
      )}
      {DEALS.map((d, i) => {
        const shown = n.ahead ? i <= n.signed || (i === 2 && n.refused) : i < n.signed;
        if (!shown || n.turned >= 1) return null;
        const tx = i * (tw + (tight ? 6 : 14));
        const no = n.ahead && i === 2 && n.refused;
        const asked = n.ahead && i >= n.signed && !no;
        return (
          <g key={i} opacity={1 - n.turned}>
            <rect x={tx} y={ticketY} width={tw} height={n.ahead ? 78 : 58} rx={6} fill="none" stroke={no ? 'var(--bad)' : asked ? 'var(--ink)' : 'var(--mid)'} strokeWidth={no || asked ? 2 : 1.5} strokeDasharray="5 5" />
            <text className="story-sub" x={tx + tw / 2} y={ticketY + 22} textAnchor="middle" style={{ fill: 'var(--ink)', fontWeight: 600 }}>
              {NAMES[i]}
            </text>
            <Note x={tx + tw / 2} y={ticketY + 42} tone={no ? 'bad' : undefined}>
              {no ? 'turned down' : tight ? `${d}% later` : `promised ${d}% later`}
            </Note>
            {n.ahead && (
              <Note x={tx + tw / 2} y={ticketY + 64} tone={i === 2 ? 'bad' : 'ok'}>
                {tight ? `you’d own ${Math.round(keep(i + 1))}%` : `you would end up with ${Math.round(keep(i + 1))}%`}
              </Note>
            )}
          </g>
        );
      })}
      {billed && n.turned >= 1 && (
        <Note x={(you * px + x) / 2} y={top + BAR + 22} tone="bad">
          {tight ? 'the 3 promises' : 'the three promises, now shares'}
        </Note>
      )}
      <Count
        x={0}
        anchor="start"
                n={`${Math.round(you)}%`}
        after={n.ahead ? 'would be yours' : 'is yours'}
        tone={n.ahead ? 'ok' : billed && you < 70 ? 'bad' : undefined}
      />
    </>
  );
}

export function Dilution() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="Two founders own a whole company and promise three investors 10, 10 and 15 percent of it later. When a big investor buys 20 percent, the promises turn into shares and the founders are left with 52 percent. Working that out before each deal shows the third one coming."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
