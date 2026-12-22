"use client";

/**
 * SplitButton, a primary action joined to a chevron that opens a menu of
 * related actions (deploy / schedule / roll back, publish / schedule…).
 *
 * Props: label, onPrimary, items[] ({ id, label, description?, icon?,
 * shortcut?, danger?, disabled?, separatorBefore? }), onSelect(item),
 * variant ("primary" | "secondary"), size ("md" | "lg"), icon, align
 * ("start" | "end"), menuLabel, theme, disabled.
 *
 * Browser support: all evergreen browsers. The menu flips above the button
 * when there is not enough room below.
 * Accessibility: WAI-ARIA menu button pattern. The chevron has
 * aria-haspopup="menu" / aria-expanded / aria-controls; the menu is
 * role="menu" with role="menuitem" children and roving focus. Keys:
 * ArrowDown/Up open + move, Home/End, type-ahead, Enter/Space activate,
 * Escape closes and returns focus, Tab closes. Reduced motion: no scale.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import "./split-button.css";
import type { KeyboardEvent, ReactNode } from "react";

export interface SplitItem {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  separatorBefore?: boolean;
}

export interface SplitButtonProps {
  label: ReactNode;
  items: SplitItem[];
  onPrimary?: () => void;
  onSelect?: (item: SplitItem) => void;
  variant?: "primary" | "secondary";
  size?: "md" | "lg";
  icon?: ReactNode;
  align?: "start" | "end";
  menuLabel?: string;
  disabled?: boolean;
  theme?: "light" | "dark";
  className?: string;
}

export function SplitButton({
  label,
  items,
  onPrimary,
  onSelect,
  variant = "primary",
  size = "md",
  icon,
  align = "end",
  menuLabel = "More actions",
  disabled,
  theme,
  className,
}: SplitButtonProps) {
  const [open, setOpen] = useState(false);
  const [flip, setFlip] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const typed = useRef({ s: "", t: 0 });
  const frame = useRef(0);

  const focusItem = useCallback((i: number) => {
    const els = menu.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])');
    if (!els || !els.length) return;
    els[(i + els.length) % els.length].focus();
  }, []);
  const close = useCallback((refocus = true) => {
    setOpen(false);
    if (refocus) toggle.current?.focus();
  }, []);

  // flip above when there is no room below
  useLayoutEffect(() => {
    if (!open || !root.current || !menu.current) return;
    const r = root.current.getBoundingClientRect();
    const h = menu.current.offsetHeight + 12;
    setFlip(window.innerHeight - r.bottom < h && r.top > h);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    return () => {
      window.clearTimeout(typed.current.t);
      cancelAnimationFrame(frame.current);
    };
  }, []);

  const openAt = (where: "first" | "last") => {
    setOpen(true);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      focusItem(where === "first" ? 0 : -1);
    });
  };

  const onToggleKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openAt("first");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openAt("last");
    }
  };

  const onMenuKey = (e: KeyboardEvent) => {
    const els = Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not([disabled])') ?? []);
    const cur = els.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown") (e.preventDefault(), focusItem(cur + 1));
    else if (e.key === "ArrowUp") (e.preventDefault(), focusItem(cur - 1));
    else if (e.key === "Home") (e.preventDefault(), focusItem(0));
    else if (e.key === "End") (e.preventDefault(), focusItem(-1));
    else if (e.key === "Escape") (e.preventDefault(), close());
    else if (e.key === "Tab") setOpen(false);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const t = typed.current;
      window.clearTimeout(t.t);
      t.s += e.key.toLowerCase();
      t.t = window.setTimeout(() => (t.s = ""), 600);
      const hit = els.findIndex((el) => (el.textContent ?? "").trim().toLowerCase().startsWith(t.s));
      if (hit >= 0) focusItem(hit);
    }
  };

  const choose = (it: SplitItem) => {
    setOpen(false);
    toggle.current?.focus();
    onSelect?.(it);
  };

  return (
    <span ref={root} className={`fd-split${className ? " " + className : ""}`} data-variant={variant} data-size={size} data-align={align} data-open={open || undefined} data-flip={flip || undefined} data-fd-theme={theme}>
      <span className="fd-split-group" role="group">
        <button type="button" className="fd-split-main" disabled={disabled} onClick={onPrimary}>
          {icon && <span className="fd-split-ic">{icon}</span>}
          <span>{label}</span>
        </button>
        <span className="fd-split-sep" aria-hidden="true" />
        <button
          ref={toggle}
          type="button"
          className="fd-split-chev"
          aria-label={menuLabel}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          disabled={disabled}
          onClick={() => (open ? setOpen(false) : openAt("first"))}
          onKeyDown={onToggleKey}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      </span>

      {open && (
        <div ref={menu} id={menuId} className="fd-split-menu" role="menu" aria-label={menuLabel} onKeyDown={onMenuKey}>
          {items.map((it) => (
            <span key={it.id} className="fd-split-row" data-sep={it.separatorBefore || undefined}>
              <button
                type="button"
                role="menuitem"
                className="fd-split-item"
                data-danger={it.danger || undefined}
                disabled={it.disabled}
                tabIndex={-1}
                onClick={() => choose(it)}
              >
                {it.icon && <span className="fd-split-ic">{it.icon}</span>}
                <span className="fd-split-txt">
                  <span className="fd-split-t">{it.label}</span>
                  {it.description && <span className="fd-split-d">{it.description}</span>}
                </span>
                {it.shortcut && <kbd className="fd-split-kbd">{it.shortcut}</kbd>}
              </button>
            </span>
          ))}
        </div>
      )}
    </span>
  );
}
