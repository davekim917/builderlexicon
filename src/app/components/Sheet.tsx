import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useMediaQuery, useScrollLock } from '../hooks';

const ENTER_MS = 320;
const EXIT_MS = 220;
const VELOCITY_DISMISS = 0.11; // px/ms — a quick flick dismisses below the distance threshold
const DISTANCE_DISMISS = 0.25; // fraction of sheet height

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Modal surface used by the Live Studio (desktop right slide-over, mobile bottom sheet) and
 * the Prompt Builder (bottom sheet everywhere). Enter/exit are CSS transitions on transform
 * (interruptible); mobile sheets support pointer-captured drag-to-dismiss with a velocity
 * threshold and damped resistance past the top boundary.
 */
export function Sheet({
  open,
  onClose,
  labelledBy,
  kind,
  initiallyOpen = false,
  instant = false,
  children,
  className = '',
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  kind: 'studio' | 'builder';
  /** Server-rendered open (deep link) — skip the enter transition. */
  initiallyOpen?: boolean;
  /** Keyboard-initiated open/close: no animation (0ms), per the motion rules. */
  instant?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(open && initiallyOpen);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const isMobile = useMediaQuery('(max-width: 719px)');
  const sheetMode = kind === 'builder' || isMobile;

  /** Set when this sheet closes itself from Esc, so that close is instant too. */
  const keyboardClose = useRef(false);

  useScrollLock(mounted);

  useIsoLayoutEffect(() => {
    const skip = instant || keyboardClose.current;
    keyboardClose.current = false;
    if (open) {
      returnFocus.current = (document.activeElement as HTMLElement) ?? null;
      setMounted(true);
      if (skip) {
        setVisible(true);
        return;
      }
      // Two frames so the closed state paints before the transition to open.
      let r2 = 0;
      const r1 = requestAnimationFrame(() => {
        r2 = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(r1);
        cancelAnimationFrame(r2);
      };
    }
    setVisible(false);
    if (skip) {
      setMounted(false);
      return;
    }
    const t = window.setTimeout(() => setMounted(false), EXIT_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `instant` is read at the moment `open` flips
  }, [open]);

  // Focus the panel on open; on close, return focus to the trigger — unless the user has
  // already moved focus elsewhere (e.g. "/" jumped to search), which must win.
  useEffect(() => {
    if (open && mounted) panelRef.current?.focus({ preventScroll: true });
    if (!open && !mounted && returnFocus.current) {
      const active = document.activeElement;
      const focusIsLoose = !active || active === document.body || active === document.documentElement;
      if (focusIsLoose && document.contains(returnFocus.current)) returnFocus.current.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [open, mounted]);

  // Esc closes the topmost sheet in 0ms.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      e.preventDefault();
      keyboardClose.current = true;
      onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Focus trap (Tab cycles inside the panel).
  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !panelRef.current) return;
    const focusables = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  // ── Drag to dismiss (mobile sheet) ──
  const drag = useRef<{ id: number; startY: number; startT: number; dy: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (!sheetMode || drag.current) return; // ignore extra touch points mid-drag
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement;
    // Only the grab area starts a drag, so sliders inside the demo keep working.
    if (!target.closest('[data-drag-handle]')) return;
    drag.current = { id: e.pointerId, startY: e.clientY, startT: performance.now(), dy: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    if (panelRef.current) panelRef.current.style.transition = 'none';
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id || !panelRef.current) return;
    const raw = e.clientY - d.startY;
    // Damped resistance when pulling past the top boundary.
    const dy = raw < 0 ? -Math.min(24, Math.sqrt(-raw) * 2.5) : raw;
    d.dy = dy;
    panelRef.current.style.transform = `translateY(${dy}px)`;
  };
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id || !panelRef.current) return;
    drag.current = null;
    const el = panelRef.current;
    const elapsed = Math.max(1, performance.now() - d.startT);
    const velocity = Math.abs(d.dy) / elapsed;
    el.style.transition = '';
    const dismiss = d.dy > 0 && (d.dy >= el.offsetHeight * DISTANCE_DISMISS || velocity > VELOCITY_DISMISS);
    if (dismiss) {
      el.style.transform = '';
      onClose();
    } else {
      el.style.transform = '';
    }
  };

  if (!mounted) return null;
  return (
    <div className={`sheet-root sheet-${kind} ${className}`} data-open={visible} style={{ '--enter': `${ENTER_MS}ms`, '--exit': `${EXIT_MS}ms` } as React.CSSProperties}>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        className="sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="sheet-handle" data-drag-handle aria-hidden="true">
          <span />
        </div>
        {children}
      </div>
    </div>
  );
}
