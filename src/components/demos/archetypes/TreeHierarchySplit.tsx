import { useState } from 'react';
import type { TreeHierarchySplitConfig } from '../../../data/types';
import { parseQuantity } from '../engines/math';
import { Badge, Controls, Readout, Readouts, Segmented, Summary } from '../kit';

type Root = TreeHierarchySplitConfig['modes'][number]['root'];

/** Roll-up check: do the children sum to their parent? Null when non-additive or not comparable quantities. */
export function rollup(
  root: Root,
  modeRollup: 'sum' | 'none' = 'sum',
): { parent: number; childSum: number; coherent: boolean } | null {
  if (modeRollup === 'none') return null;
  const parent = parseQuantity(root.value);
  const kids = root.children ?? [];
  if (parent === null || kids.length < 2) return null;
  const parsedKids = kids.map((c) => parseQuantity(c.value));
  if (parsedKids.some((v) => v === null)) return null;
  const children = parsedKids as NonNullable<(typeof parsedKids)[number]>[];
  if (children.some((c) => c.currency !== parent.currency)) return null;
  if (parent.unitWords > 1 && children.some((c) => c.unit !== parent.unit)) return null;
  const explicitUnits = new Set([parent.unit, ...children.map((c) => c.unit)].filter(Boolean));
  if (explicitUnits.size > 1) return null;
  const childSum = children.reduce((a, b) => a + b.value, 0);
  return {
    parent: parent.value,
    childSum,
    coherent: Math.abs(childSum - parent.value) <= Math.max(1e-9, Math.abs(parent.value) * 0.005),
  };
}

/** Points right when closed, down when open; a dot when there is nothing to open. */
function Caret({ open }: { open?: boolean }) {
  return (
    <svg className="tree-caret" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      {open === undefined ? <circle cx="6" cy="6" r="1.8" fill="currentColor" /> : <path d={open ? 'M2.5 4.5L6 8l3.5-3.5' : 'M4.5 2.5L8 6l-3.5 3.5'} fill="none" stroke="currentColor" strokeWidth="1.5" />}
    </svg>
  );
}

/** Expandable hierarchy (reconciliation, schema shape, metric tree) with a roll-up sum check. */
export default function TreeHierarchySplit({ config }: { config: TreeHierarchySplitConfig }) {
  const [modeId, setModeId] = useState(config.modes[0].id);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const mode = config.modes.find((m) => m.id === modeId) ?? config.modes[0];
  const r = rollup(mode.root, mode.rollup);
  const toggle = (key: string) => setCollapsed((c) => ({ ...c, [key]: !c[key] }));
  const kids = mode.root.children ?? [];
  return (
    <>
      <Controls>
        <Segmented label="Structure" value={mode.id} onChange={setModeId} options={config.modes.map((m) => ({ value: m.id, label: m.label }))} />
      </Controls>
      <div className="tree" role="tree" aria-label={mode.label}>
        <div className="tree-node tree-root" role="treeitem" aria-expanded={!collapsed.root} aria-selected={false}>
          <button type="button" className="tree-btn press" onClick={() => toggle('root')} aria-label={`${collapsed.root ? 'Expand' : 'Collapse'} ${mode.root.label}`}>
            <Caret open={kids.length ? !collapsed.root : undefined} />
            <span className="tree-label">{mode.root.label}</span>
            <span className="tree-value mono tabular">{mode.root.value}</span>
          </button>
          {!collapsed.root && kids.length > 0 && (
            <ul role="group">
              {kids.map((c, i) => {
                const key = `c${i}`;
                const grand = c.children ?? [];
                return (
                  <li key={c.label} className="tree-node" role="treeitem" aria-expanded={grand.length ? !collapsed[key] : undefined} aria-selected={false}>
                    <button type="button" className="tree-btn press" onClick={() => grand.length && toggle(key)} aria-label={grand.length ? `${collapsed[key] ? 'Expand' : 'Collapse'} ${c.label}` : c.label}>
                      <Caret open={grand.length ? !collapsed[key] : undefined} />
                      <span className="tree-label">{c.label}</span>
                      <span className="tree-value mono tabular">{c.value}</span>
                      {c.badge && <Badge tone={/coherent|ok|✓|pass/i.test(c.badge) && !/!=|≠|incoherent/i.test(c.badge) ? 'ok' : 'warn'}>{c.badge}</Badge>}
                    </button>
                    {grand.length > 0 && !collapsed[key] && (
                      <ul role="group">
                        {grand.map((g) => (
                          <li key={g.label} className="tree-node tree-leaf" role="treeitem" aria-selected={false}>
                            <Caret />
                            <span className="tree-label">{g.label}</span>
                            <span className="tree-value mono tabular">{g.value}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
      <Readouts>
        {r ? (
          <>
            <Readout label="Parent total" value={r.parent.toLocaleString('en-US')} />
            <Readout label="Sum of children" value={r.childSum.toLocaleString('en-US')} tone={r.coherent ? 'ok' : 'bad'} sub={r.coherent ? 'adds up' : `off by ${(r.childSum - r.parent).toLocaleString('en-US')}`} />
          </>
        ) : (
          <Readout label="Branches" value={kids.length} />
        )}
      </Readouts>
      <Summary tone={r ? (r.coherent ? 'ok' : 'bad') : 'neutral'}>
        {mode.label}: {r ? `children sum to ${r.childSum.toLocaleString('en-US')} vs parent ${r.parent.toLocaleString('en-US')} (${r.coherent ? 'coherent' : 'incoherent'}). ` : ''}
        {mode.reconciliationNote}
      </Summary>
    </>
  );
}
