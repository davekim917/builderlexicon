import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { VOICES, getVoice } from '../../data/voices';
import { countFor, voiceMenu, type DomainChoice, type VoiceChoice, type VoiceGroup, type VoiceMatrix, type VoiceOption } from '../../lib/voiceFilter';
import { useMediaQuery, useScrollLock } from '../hooks';

/** Popover open/close timings (spec §1.5); the bottom sheet uses 280ms (see styles.css). */
const POPOVER_EXIT_MS = 120;
const SHEET_EXIT_MS = 280;
/** Swipe-to-dismiss thresholds for the mobile sheet. */
export const SHEET_VELOCITY_DISMISS = 0.11; // px/ms
export const SHEET_DISTANCE_DISMISS = 0.35; // fraction of sheet height

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface VoiceFilterProps {
  matrix: VoiceMatrix;
  /** Active domain ('all' also covers the Saved view). */
  domain: DomainChoice;
  voice: VoiceChoice;
  /** `switchesDomain` = picked from "Other domains": the caller must move to All domains. */
  onPick: (voice: VoiceChoice, switchesDomain: boolean) => void;
}

type Phase = 'closed' | 'opening' | 'open' | 'closing';

function Check() {
  return (
    <svg className="vf-check" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Categorized Voice filter (v3 spec §1). Trigger + origin-aware grouped popover (≥ 768px) or a
 * swipe-to-dismiss bottom sheet (< 768px). ARIA listbox semantics with roving focus: Enter /
 * Space / ArrowDown on the trigger open it in 0ms and focus the active option; ArrowUp/Down skip
 * group headers, Home/End jump, Enter/Space select, Escape closes and returns focus to the trigger.
 */
export function VoiceFilter({ matrix, domain, voice, onPick }: VoiceFilterProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [phase, setPhase] = useState<Phase>('closed');
  const [instant, setInstant] = useState(false);
  const [showOther, setShowOther] = useState(false);
  const [align, setAlign] = useState<'left' | 'right'>('left');
  const [maxH, setMaxH] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const baseId = useId();
  const listId = `${baseId}-list`;
  const otherHeadId = `${baseId}-other`;

  const open = phase === 'opening' || phase === 'open';
  const mounted = phase !== 'closed';
  const menu = voiceMenu(matrix, domain);
  const activeVoice = voice !== 'all' ? getVoice(voice) : undefined;
  const triggerCount = countFor(matrix, domain, voice);

  useScrollLock(mounted && isMobile);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const openMenu = useCallback((viaKeyboard: boolean) => {
    window.clearTimeout(closeTimer.current);
    const r = triggerRef.current?.getBoundingClientRect();
    // Origin-aware: anchor to whichever trigger edge leaves room for the 360px panel.
    if (r) {
      setAlign(r.left + 360 > window.innerWidth - 12 ? 'right' : 'left');
      // min(420px, 60vh), clamped to the room below the trigger so the panel never runs off-screen.
      setMaxH(Math.max(180, Math.min(420, window.innerHeight * 0.6, window.innerHeight - r.bottom - 16)));
    }
    setInstant(viaKeyboard);
    setShowOther(false);
    setPhase(viaKeyboard ? 'open' : 'opening');
  }, []);

  const closeMenu = useCallback(
    (opts: { instant?: boolean; restoreFocus?: boolean } = {}) => {
      window.clearTimeout(closeTimer.current);
      if (opts.restoreFocus) triggerRef.current?.focus({ preventScroll: true });
      if (opts.instant) {
        setInstant(true);
        setPhase('closed');
        return;
      }
      setInstant(false);
      setPhase('closing');
      closeTimer.current = window.setTimeout(() => setPhase('closed'), isMobile ? SHEET_EXIT_MS : POPOVER_EXIT_MS);
    },
    [isMobile],
  );

  // Pointer open: paint the closed state for one frame, then transition to open.
  useEffect(() => {
    if (phase !== 'opening') return;
    // Two frames: a click flushes effects before paint, so one frame could skip the closed state.
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setPhase((p) => (p === 'opening' ? 'open' : p)));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [phase]);

  const options = () => Array.from((isMobile ? sheetRef.current : panelRef.current)?.querySelectorAll<HTMLElement>('[role="option"]:not([aria-disabled="true"])') ?? []);

  // Focus the active option (else the first) as soon as the menu mounts.
  useIsoLayoutEffect(() => {
    if (!mounted || phase === 'closing') return;
    const list = options();
    if (!list.length) return;
    if (list.includes(document.activeElement as HTMLElement)) return;
    (list.find((el) => el.getAttribute('aria-selected') === 'true') ?? list[0]).focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run when the menu mounts
  }, [mounted, isMobile]);

  // Outside pointer closes the desktop popover (the sheet has its own backdrop).
  useEffect(() => {
    if (!open || isMobile) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) closeMenu();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, isMobile, closeMenu]);

  const pick = (opt: { voice: VoiceChoice; switchesDomain: boolean }, viaKeyboard: boolean) => {
    onPick(opt.voice, opt.switchesDomain);
    closeMenu({ instant: viaKeyboard, restoreFocus: true });
  };

  const onTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) openMenu(true);
    }
  };

  const onListKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    const list = options();
    const idx = list.indexOf(document.activeElement as HTMLElement);
    const focusAt = (i: number) => list[Math.max(0, Math.min(list.length - 1, i))]?.focus();
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        focusAt(idx + 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        focusAt(idx <= 0 ? 0 : idx - 1);
        break;
      case 'Home':
        e.preventDefault();
        focusAt(0);
        break;
      case 'End':
        e.preventDefault();
        focusAt(list.length - 1);
        break;
      case 'Enter':
      case ' ': {
        const el = document.activeElement as HTMLElement | null;
        if (el?.getAttribute('role') !== 'option') return; // buttons (disclosure, close) keep native behaviour
        e.preventDefault();
        pick({ voice: el.dataset.voice as VoiceChoice, switchesDomain: el.dataset.switches === 'true' }, true);
        break;
      }
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        closeMenu({ instant: true, restoreFocus: true });
        break;
      case 'Tab':
        if (!isMobile) closeMenu({ instant: true });
        else trapTab(e);
        break;
    }
  };

  const trapTab = (e: ReactKeyboardEvent<HTMLElement>) => {
    const box = sheetRef.current;
    if (!box) return;
    const f = Array.from(box.querySelectorAll<HTMLElement>('button:not([disabled]), [role="option"]'));
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // ── swipe-to-dismiss (mobile sheet handle) ──
  const drag = useRef<{ id: number; startY: number; startT: number; dy: number } | null>(null);
  const onHandleDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current || (e.pointerType === 'mouse' && e.button !== 0)) return; // ignore extra touch points
    drag.current = { id: e.pointerId, startY: e.clientY, startT: performance.now(), dy: 0 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (sheetRef.current) sheetRef.current.style.transition = 'none';
  };
  const onHandleMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id || !sheetRef.current) return;
    const raw = e.clientY - d.startY;
    d.dy = raw < 0 ? -Math.min(24, Math.sqrt(-raw) * 2.5) : raw; // damped past the top
    sheetRef.current.style.transform = `translateY(${d.dy}px)`;
  };
  const onHandleUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id || !sheetRef.current) return;
    drag.current = null;
    const el = sheetRef.current;
    const velocity = Math.abs(d.dy) / Math.max(1, performance.now() - d.startT);
    const dismiss = d.dy > 0 && (d.dy >= el.offsetHeight * SHEET_DISTANCE_DISMISS || velocity > SHEET_VELOCITY_DISMISS);
    el.style.transition = '';
    el.style.transform = '';
    if (dismiss) closeMenu({ restoreFocus: true });
  };

  const optionRow = (o: VoiceOption, key: string) => {
    const selected = voice === o.voice.id;
    return (
      <div
        key={key}
        role="option"
        tabIndex={-1}
        aria-selected={selected}
        aria-disabled={o.count === 0 || undefined}
        data-voice={o.voice.id}
        data-switches={o.switchesDomain}
        className="vf-opt"
        onClick={() => o.count > 0 && pick({ voice: o.voice.id, switchesDomain: o.switchesDomain }, false)}
      >
        <span className="vf-opt-text">
          <span className="vf-name">{o.voice.label}</span>
          <span className="vf-desc">{o.voice.descriptor}</span>
        </span>
        <span className="vf-count tabular">
          {o.count}
          <span className="sr-only"> {o.count === 1 ? 'term' : 'terms'}</span>
        </span>
        <span className="vf-check-slot">{selected && <Check />}</span>
      </div>
    );
  };

  const group = (g: VoiceGroup, prefix: string, pinned = false) => (
    <div key={`${prefix}-${g.domain}`} role="group" aria-labelledby={`${baseId}-${prefix}-${g.domain}`} className={pinned ? 'vf-group vf-group-pinned' : 'vf-group'}>
      <div role="presentation" id={`${baseId}-${prefix}-${g.domain}`} className="vf-group-head">
        {g.label}
      </div>
      {g.options.map((o) => optionRow(o, `${prefix}-${o.voice.id}`))}
    </div>
  );

  const content = (
    <>
      <div role="listbox" id={listId} aria-label="Filter by practitioner voice" className="vf-list">
        <div
          role="option"
          tabIndex={-1}
          aria-selected={voice === 'all'}
          data-voice="all"
          data-switches="false"
          className="vf-opt vf-opt-all"
          onClick={() => pick({ voice: 'all', switchesDomain: false }, false)}
        >
          <span className="vf-opt-text">
            <span className="vf-name">All voices</span>
          </span>
          <span className="vf-count tabular">
            {menu.allCount}
            <span className="sr-only"> terms</span>
          </span>
          <span className="vf-check-slot">{voice === 'all' && <Check />}</span>
        </div>
        {menu.primary.map((g) => group(g, 'p', domain !== 'all'))}
      </div>
      {menu.other.length > 0 && (
        <div className="vf-other" data-expanded={showOther}>
          <hr className="vf-divider" />
          <p id={otherHeadId} className="vf-section-head">
            Other domains (switches to all domains)
          </p>
          {isMobile && !showOther ? (
            <button type="button" className="vf-disclosure press" aria-expanded={false} aria-controls={`${listId}-other`} onClick={() => setShowOther(true)}>
              Show all {VOICES.length} voices
            </button>
          ) : (
            <div role="listbox" id={`${listId}-other`} aria-labelledby={otherHeadId} className="vf-list vf-list-other">
              {menu.other.map((g) => group(g, 'o'))}
            </div>
          )}
        </div>
      )}
    </>
  );

  const state = phase === 'open' ? 'open' : 'closed';
  return (
    <div
      className="vf"
      ref={rootRef}
      data-active={Boolean(activeVoice)}
      onBlur={(e) => {
        // Focus moved to another control (e.g. "/" → search): close. A null relatedTarget is a
        // click on non-focusable popover chrome (headers), which must not close it.
        const to = e.relatedTarget as Node | null;
        if (open && !isMobile && to && !rootRef.current?.contains(to)) closeMenu({ instant: true });
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="vf-trigger press"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={mounted ? listId : undefined}
        onClick={(e) => (open ? closeMenu() : openMenu(e.detail === 0))}
        onKeyDown={onTriggerKeyDown}
      >
        <span className="vf-trigger-label">
          {activeVoice ? (
            <>
              Voice: <strong>{activeVoice.label}</strong>
            </>
          ) : (
            'All voices'
          )}
        </span>
        {activeVoice && <span className="vf-trigger-count tabular">{triggerCount}</span>}
        <svg className="vf-chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {activeVoice && (
        <button type="button" className="vf-clear press" aria-label={`Clear voice filter (${activeVoice.label})`} onClick={() => onPick('all', false)}>
          <span aria-hidden="true">×</span>
        </button>
      )}

      {mounted && !isMobile && (
        <div
          ref={panelRef}
          className="vf-pop"
          data-state={state}
          data-instant={instant || undefined}
          data-align={align}
          style={{ '--transform-origin': align === 'right' ? 'top right' : 'top left', ...(maxH ? { maxHeight: `${Math.round(maxH)}px` } : {}) } as CSSProperties}
          onKeyDown={onListKeyDown}
        >
          {content}
        </div>
      )}

      {mounted &&
        isMobile &&
        createPortal(
          <div className="vf-sheet-root" data-state={state} data-instant={instant || undefined}>
            <div className="vf-backdrop" aria-hidden="true" onClick={() => closeMenu({ restoreFocus: true })} />
            <div ref={sheetRef} className="vf-sheet" role="dialog" aria-modal="true" aria-labelledby={`${baseId}-sheet-title`} onKeyDown={onListKeyDown}>
              <div className="vf-handle" data-drag-handle aria-hidden="true" onPointerDown={onHandleDown} onPointerMove={onHandleMove} onPointerUp={onHandleUp} onPointerCancel={onHandleUp}>
                <span />
              </div>
              <div className="vf-sheet-head">
                <h2 id={`${baseId}-sheet-title`}>Filter by voice</h2>
                <button type="button" className="icon-btn press" aria-label="Close voice filter" onClick={() => closeMenu({ restoreFocus: true })}>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <div className="vf-sheet-scroll">{content}</div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
