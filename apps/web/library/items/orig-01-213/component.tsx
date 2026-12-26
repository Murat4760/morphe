"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./shortcut-list-sheet.css";

export type Shortcut = { key: string; label: string; description: string };
export type ShortcutListSheetProps = {
  shortcuts?: Shortcut[];
  children?: ReactNode;
  autoDemo?: boolean;
  onShortcut?: (shortcut: Shortcut) => void;
  className?: string;
};

const defaults: Shortcut[] = [
  { key: "m", label: "Menu", description: "Jump to the menu" },
  { key: "b", label: "Book", description: "Jump to table booking" },
  { key: "h", label: "Hours", description: "Jump to opening hours" },
];

function typing(target: EventTarget | null) {
  return target instanceof HTMLElement && (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable);
}

export default function ShortcutListSheet({ shortcuts = defaults, children, autoDemo = false, onShortcut, className = "" }: ShortcutListSheetProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [note, setNote] = useState("Shortcuts are ready when this part of the page has focus.");
  const openRef = useRef(false);
  openRef.current = open;

  const run = (shortcut: Shortcut, automatic = false) => {
    setOpen(true);
    setActive(shortcut.key);
    setNote(`${shortcut.description}.`);
    if (!automatic) onShortcut?.(shortcut);
  };

  const keyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (typing(event.target)) return;
    if (event.key === "?" || (event.key === "/" && event.shiftKey)) {
      event.preventDefault();
      setOpen((current) => !current);
      setNote(openRef.current ? "Shortcut list closed." : "Shortcut list open.");
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      setNote("Shortcut list closed.");
      return;
    }
    const found = shortcuts.find((shortcut) => shortcut.key.toLowerCase() === event.key.toLowerCase());
    if (found) {
      event.preventDefault();
      run(found);
    }
  };

  useEffect(() => {
    if (!autoDemo) return undefined;
    const timers = [
      window.setTimeout(() => { setOpen(true); setNote("Shortcut list open."); }, 420),
      window.setTimeout(() => run(shortcuts[0], true), 980),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, shortcuts]);

  return (
    <section className={`sls ${className}`.trim()} aria-label="Keyboard shortcut helper" onKeyDown={keyDown}>
      <div className="sls-page">
        <div className="sls-bar">
          <span className="sls-title">Page keys</span>
          <button aria-controls={`${id}-sheet`} aria-expanded={open} className="sls-open" onClick={() => { setOpen(!open); setNote(open ? "Shortcut list closed." : "Shortcut list open."); }} type="button">? Shortcuts</button>
        </div>
        <div className="sls-content">{children}</div>
      </div>
      {open && (
        <div className="sls-sheet" id={`${id}-sheet`} role="group" aria-label="Keyboard shortcuts">
          <div className="sls-sheet-head">
            <strong>Press a key</strong>
            <button aria-label="Close shortcut list" onClick={() => { setOpen(false); setNote("Shortcut list closed."); }} type="button">×</button>
          </div>
          <div className="sls-list">
            {shortcuts.map((shortcut) => (
              <div className="sls-row" data-active={active === shortcut.key} key={shortcut.key}>
                <kbd>{shortcut.key}</kbd>
                <span>{shortcut.label}</span>
                <small>{shortcut.description}</small>
              </div>
            ))}
          </div>
          <p className="sls-note" aria-live="polite">{note}</p>
        </div>
      )}
      {!open && <p className="sls-live" aria-live="polite">{note}</p>}
    </section>
  );
}
