import { useEffect, useState } from 'react';

export interface Notice {
  text: string;
  href?: string;
  link?: string;
  undo?: () => void;
}

let show: ((n: Notice) => void) | undefined;
export const notify = (n: Notice) => show?.(n);

/** One short message at the foot of the screen, with the next step in it. */
export function Toast() {
  const [notice, setNotice] = useState<(Notice & { id: number }) | null>(null);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    let id = 0;
    show = (n) => setNotice({ ...n, id: ++id });
    return () => {
      show = undefined;
    };
  }, []);
  useEffect(() => {
    if (!notice || held) return;
    const t = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(t);
  }, [notice, held]);
  return (
    <div className="toast-zone" role="status">
      {notice && (
        <div className="toast" key={notice.id} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <span>{notice.text}</span>
          {notice.href && <a href={notice.href}>{notice.link}</a>}
          {notice.undo && (
            <button
              type="button"
              onClick={() => {
                notice.undo?.();
                setNotice(null);
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
