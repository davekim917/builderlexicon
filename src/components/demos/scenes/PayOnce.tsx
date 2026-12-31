import { Story } from './Story';
import { moving } from './clock';
import { Box, Count, Head, MID, Note, STAGE, Traveller, isTight } from './kit';
import { END, MOVES, STEPS, now } from './pay-once';

function Frame({ t, w }: { t: number; w: number }) {
  const tight = isTight(w);
  const bw = tight ? 78 : 150;
  const sx = (w - bw) / 2;
  const n = now(t);
  const fixing = t >= STEPS[3].at;
  const at = { app: { x: bw - 16, y: MID }, shop: { x: w / 2, y: MID + (fixing ? 22 : 0) }, card: { x: w - bw + 16, y: MID } };
  const paid = n.app === 'Paid';
  const tone = n.charges > 1 ? 'bad' : undefined;
  return (
    <>
      <Head x={0} anchor="start" name="Your app" sub={tight ? 'one order' : 'one order, one tap'} />
      <Head x={w / 2} anchor="middle" name="Shop" sub={tight ? 'takes it' : 'takes the order'} />
      <Head x={w} anchor="end" name="Your card" sub={tight ? 'is charged' : 'gets charged'} />

      <Box x={0} w={bw} />
      <rect x={10} y={MID - 17} width={bw - 20} height={34} rx={5} fill={paid ? (fixing ? 'var(--ok)' : 'var(--ink)') : 'none'} stroke={paid ? 'none' : 'var(--mid)'} strokeWidth={1.5} />
      <text className="story-sub" x={bw / 2} y={MID + 5} textAnchor="middle" style={{ fill: paid ? 'var(--plate)' : 'var(--ink)', fontWeight: 600 }}>
        {n.app}
      </text>

      <Box x={sx} w={bw} tone={n.known ? 'ok' : undefined} />
      {!n.noted &&
        Array.from({ length: n.orders }, (_, i) => (
          <Note key={i} x={w / 2} y={STAGE.top + 30 + i * 22} tone={i ? 'bad' : 'ink'}>
            {i ? 'another order' : 'an order'}
          </Note>
        ))}
      {n.noted && (
        <>
          <Note x={w / 2} y={STAGE.top + 30} tone={n.known ? 'ok' : 'ink'}>
            no. 71
          </Note>
          <Note x={w / 2} y={STAGE.top + 48} tone={n.known ? 'ok' : 'ink'}>
            {tight ? 'is paid' : 'is already paid'}
          </Note>
        </>
      )}

      {n.dropped && (
        <>
          <path d={`M${at.shop.x + (at.app.x - at.shop.x) * 0.55 - 7} ${at.shop.y - 7}l14 14m0 -14l-14 14`} stroke="var(--bad)" strokeWidth={3} strokeLinecap="round" />
          <Note x={at.shop.x + (at.app.x - at.shop.x) * 0.55} y={at.shop.y + 28} tone="bad">
            lost
          </Note>
        </>
      )}

      <Box x={w - bw} w={bw} tone={tone} />
      {Array.from({ length: n.charges }, (_, i) => (
        <g key={i}>
          <rect x={w - bw + 10} y={STAGE.top + 14 + i * 40} width={bw - 20} height={32} rx={4} fill={i ? 'var(--bad)' : 'var(--edge)'} fillOpacity={i ? 1 : 0.45} />
          <text className="story-sub" x={w - bw / 2} y={STAGE.top + 35 + i * 40} textAnchor="middle" style={{ fill: i ? 'var(--paper)' : 'var(--ink)', fontWeight: 600 }}>
            $40
          </text>
        </g>
      ))}

      {moving(MOVES, t).map((m) => (
        <Traveller key={m.m.at} now={m} at={at} />
      ))}
      <Count x={0} anchor="start" n={1} after="order" />
      <Count x={w} anchor="end" before="charged" n={`$${n.charges * 40}`} tone={tone ?? (fixing && paid ? 'ok' : undefined)} />
    </>
  );
}

export function PayOnce() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={STAGE.h}
      about="An app pays $40 through a shop. When the receipt is lost the app tries again and the card is charged twice. With a number on the payment, the shop recognises the retry, sends the same receipt and charges nothing more."
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
