import { useEffect, useId, useRef, useState } from 'react';
import { clientSearch } from '../search';

const MAX = 7;

/**
 * The one search field, in the header of every page. Typing lists the closest terms; Enter shows every result with its
 * drawing. "/" or Cmd+K jumps to it.
 */
export function SearchBox({ initial = '' }: { initial?: string }) {
  const [query, setQuery] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLFormElement>(null);
  const listId = useId();

  useEffect(() => setQuery(initial), [initial]);
  // Focus stays in the field, so the browser will not scroll the list to the chosen row by itself.
  useEffect(() => {
    if (active >= 0) box.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable;
      const slash = e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey;
      const k = e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey);
      if (!slash && !k) return;
      e.preventDefault();
      input.current?.focus();
      input.current?.select();
    };
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', away);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', away);
    };
  }, []);

  const q = query.trim();
  const hits = open && q.length > 1 ? clientSearch(q) : [];
  const shown = hits.slice(0, MAX);
  const all = `/?q=${encodeURIComponent(q)}`;
  const ask = `/?ask=${encodeURIComponent(q)}#ask`;
  // Terms, then "every result" (when there are more), then the plain-words box.
  const rows = [...shown.map((h) => `/terms/${h.s}`), ...(hits.length > MAX ? [all] : []), ask];
  const showing = open && q.length > 1;

  return (
    <form
      ref={box}
      className="find"
      role="search"
      action="/"
      onSubmit={(e) => {
        e.preventDefault();
        if (showing && active >= 0 && rows[active]) window.location.assign(rows[active]);
        else if (q) window.location.assign(all);
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <input
        ref={input}
        name="q"
        type="search"
        role="combobox"
        aria-expanded={showing}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showing && active >= 0 ? `${listId}-${active}` : undefined}
        aria-label="Find a term"
        placeholder="Find a term"
        value={query}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(-1);
          setOpen(true);
        }}
        onPointerDown={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            if (!showing) return input.current?.blur();
            e.preventDefault();
            setOpen(false);
            setActive(-1);
            return;
          }
          if (!showing || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
          e.preventDefault();
          const step = e.key === 'ArrowDown' ? 1 : -1;
          setActive((a) => (a + step < -1 ? rows.length - 1 : a + step >= rows.length ? -1 : a + step));
        }}
      />
      <kbd aria-hidden="true">/</kbd>
      {showing && (
        <div className="find-list" id={listId} role="listbox" aria-label="Closest terms">
          {shown.map((h, i) => (
            <a key={h.s} id={`${listId}-${i}`} role="option" aria-selected={active === i} href={rows[i]} tabIndex={-1}>
              <b>{h.t}</b>
              <span>{h.sh}</span>
            </a>
          ))}
          {!shown.length && <p>No term matches “{q}”.</p>}
          {hits.length > MAX && (
            <a id={`${listId}-${MAX}`} role="option" aria-selected={active === MAX} href={all} tabIndex={-1} className="find-more">
              See all {hits.length} terms for “{q}”
            </a>
          )}
          <a id={`${listId}-${rows.length - 1}`} role="option" aria-selected={active === rows.length - 1} href={ask} tabIndex={-1} className="find-more">
            Not it? Describe the problem in your own words
          </a>
        </div>
      )}
    </form>
  );
}
