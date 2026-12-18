import { useState } from 'react';
import { Demo, Controls, Segmented, Btn, Readouts, Readout } from './kit';

export type Scheme = 'random' | 'walk';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Deterministic "shuffled" fold assignment for random 5-fold CV.
const RANDOM_FOLD = [3, 1, 5, 2, 4, 1, 3, 5, 2, 4, 1, 3];
export const MAE = { random: [7.4, 6.8, 7.9, 7.1, 6.5], walk: [13.8, 12.9, 12.1, 12.6, 11.7] };
export const PRODUCTION_MAE = 12.9;

export type Role = 'train' | 'test' | 'gap' | 'unused' | 'leak';

export function model(scheme: Scheme, fold: number) {
  let roles: Role[];
  if (scheme === 'random') {
    const testIdx = RANDOM_FOLD.map((f, i) => (f === fold ? i : -1)).filter((i) => i >= 0);
    const firstTest = Math.min(...testIdx);
    roles = RANDOM_FOLD.map((f, i) => (f === fold ? 'test' : i > firstTest ? 'leak' : 'train'));
  } else {
    // Expanding window: train [0, 5+fold), 1-month embargo gap, test the next month.
    roles = MONTHS.map((_, i) => (i < 5 + fold ? 'train' : i === 5 + fold ? 'gap' : i === 6 + fold ? 'test' : 'unused'));
  }
  const leaked = roles.filter((r) => r === 'leak').length;
  const maes = MAE[scheme];
  const reported = maes.slice(0, fold).reduce((a, b) => a + b, 0) / fold;
  return { roles, leaked, foldMae: maes[fold - 1], reported, optimism: PRODUCTION_MAE / reported - 1 };
}

export default function SplitAnimator() {
  const [scheme, setScheme] = useState<Scheme>('random');
  const [fold, setFold] = useState(1);
  const m = model(scheme, fold);
  return (
    <Demo
      caption={
        scheme === 'random' ? (
          <>
            Fold {fold}: random K-Fold trains on <b>{m.leaked} month{m.leaked === 1 ? '' : 's'} that come after</b> the test months (red) — the model “predicts” October having seen December. Reported MAE{' '}
            <b>{m.reported.toFixed(1)}</b> vs {PRODUCTION_MAE} in production.
          </>
        ) : (
          <>
            Fold {fold}: train on Jan–{MONTHS[4 + fold]}, skip {MONTHS[5 + fold]} as an embargo gap, test on {MONTHS[6 + fold] ?? '—'}. No future rows leak; reported MAE <b>{m.reported.toFixed(1)}</b> is close to
            production ({PRODUCTION_MAE}).
          </>
        )
      }
    >
      <Controls>
        <Segmented
          label="Validation scheme"
          value={scheme}
          onChange={(v) => {
            setScheme(v);
            setFold(1);
          }}
          options={[{ value: 'random', label: 'Random 5-Fold CV' }, { value: 'walk', label: 'Walk-forward (expanding)' }]}
        />
        <div className="btn-row">
          <Btn onClick={() => setFold((f) => (f % 5) + 1)}>Step fold → {fold === 5 ? 1 : fold + 1}</Btn>
          <span className="mono small tabular">fold {fold}/5</span>
        </div>
      </Controls>
      <div className="month-grid" aria-label={`Fold ${fold} split`}>
        {MONTHS.map((mo, i) => (
          <div key={mo} className="month-cell mono" data-role={m.roles[i]}>
            <span>{mo}</span>
            <span className="tiny">{m.roles[i] === 'leak' ? 'train ⚠' : m.roles[i]}</span>
          </div>
        ))}
      </div>
      <Readouts>
        <Readout label="Future months in train" value={m.leaked} tone={m.leaked ? 'bad' : 'ok'} />
        <Readout label={`Reported MAE (folds 1–${fold})`} value={m.reported.toFixed(1)} tone={scheme === 'random' ? 'bad' : 'ok'} sub={scheme === 'random' ? 'leaked · optimistic' : 'honest'} />
        <Readout label="Production MAE" value={PRODUCTION_MAE.toFixed(1)} />
      </Readouts>
    </Demo>
  );
}
