"use client";

import { useEffect, useId, useRef, useState } from "react";
import "./guestbook-pinboard.css";

export type GuestbookNote = {
  id: string;
  quote: string;
  guest: string;
  date: string;
  detail: string;
};

export type GuestbookPinboardProps = {
  notes?: GuestbookNote[];
  activeId?: string | null;
  defaultActiveId?: string | null;
  onActiveIdChange?: (id: string | null) => void;
  className?: string;
};

const defaultNotes: GuestbookNote[] = [
  {
    id: "warm-bread",
    quote: "Warm bread, kind service.",
    guest: "Friday guest",
    date: "5 December",
    detail: "The bread came straight from the oven, and the server checked our allergies before we ordered.",
  },
  {
    id: "bright-fish",
    quote: "The fish was bright and tender.",
    guest: "First-time guest",
    date: "11 December",
    detail: "Lemon, tomato and capers kept the baked fish light. We would order it again.",
  },
  {
    id: "quiet-table",
    quote: "A quiet table, a careful meal.",
    guest: "Birthday table",
    date: "17 December",
    detail: "The room felt calm even when every table was full. The nut-free choices were clearly marked.",
  },
];

export default function GuestbookPinboard({
  notes = defaultNotes,
  activeId,
  defaultActiveId = null,
  onActiveIdChange,
  className = "",
}: GuestbookPinboardProps) {
  const baseId = useId().replace(/:/g, "");
  const [innerActiveId, setInnerActiveId] = useState<string | null>(defaultActiveId);
  const [openId, setOpenId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState(() => notes[0]?.id ?? "");
  const noteRefs = useRef(new Map<string, HTMLButtonElement>());
  const closeRef = useRef<HTMLButtonElement>(null);

  const controlled = activeId !== undefined;
  const currentActiveId = controlled ? activeId : innerActiveId;
  const ids = notes.map((note) => note.id);
  const currentFocusId = ids.includes(focusId) ? focusId : ids[0] ?? "";
  const openNote = notes.find((note) => note.id === openId) ?? null;

  const setActive = (id: string | null) => {
    if (!controlled) setInnerActiveId(id);
    onActiveIdChange?.(id);
  };

  const rememberNote = (id: string) => (node: HTMLButtonElement | null) => {
    if (node) noteRefs.current.set(id, node);
    else noteRefs.current.delete(id);
  };

  const focusNote = (id: string) => {
    setFocusId(id);
    noteRefs.current.get(id)?.focus();
  };

  const moveFocus = (fromId: string, key: string) => {
    const index = ids.indexOf(fromId);
    if (index === -1) return false;
    let nextIndex: number | null = null;
    if (key === "ArrowRight" || key === "ArrowDown") nextIndex = (index + 1) % ids.length;
    if (key === "ArrowLeft" || key === "ArrowUp") nextIndex = (index - 1 + ids.length) % ids.length;
    if (key === "Home") nextIndex = 0;
    if (key === "End") nextIndex = ids.length - 1;
    if (nextIndex === null) return false;
    focusNote(ids[nextIndex]);
    return true;
  };

  const closeOpenNote = () => {
    const closingId = openId;
    setOpenId(null);
    if (closingId) {
      window.requestAnimationFrame(() => noteRefs.current.get(closingId)?.focus());
    }
  };

  useEffect(() => {
    if (openId) closeRef.current?.focus();
  }, [openId]);

  return (
    <section className={`gb-root ${className}`} aria-label="Guestbook pinboard">
      <div className="gb-board">
        <div className="gb-heading">
          <span>Guest notes</span>
          <span aria-hidden="true">pinned this month</span>
        </div>
        <div className="gb-notes" role="group" aria-label="Pinned guest notes">
          {notes.map((note) => (
            <button
              aria-describedby={`${baseId}-${note.id}-meta`}
              className="gb-note"
              data-active={currentActiveId === note.id ? "true" : "false"}
              key={note.id}
              onBlur={() => setActive(null)}
              onClick={() => {
                setActive(note.id);
                setOpenId(note.id);
              }}
              onFocus={() => {
                setFocusId(note.id);
                setActive(note.id);
              }}
              onKeyDown={(event) => {
                if (moveFocus(note.id, event.key)) event.preventDefault();
              }}
              onMouseEnter={() => setActive(note.id)}
              onMouseLeave={() => setActive(null)}
              ref={rememberNote(note.id)}
              tabIndex={note.id === currentFocusId ? 0 : -1}
              type="button"
            >
              <span aria-hidden="true" className="gb-pin" />
              <span className="gb-text">{note.quote}</span>
              <span className="gb-meta" id={`${baseId}-${note.id}-meta`}>
                {note.guest} · {note.date}
              </span>
            </button>
          ))}
        </div>
        {openNote ? (
          <div
            aria-labelledby={`${baseId}-open-title`}
            aria-modal="false"
            className="gb-open"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                closeOpenNote();
              }
            }}
            role="dialog"
          >
            <button className="gb-close" onClick={closeOpenNote} ref={closeRef} type="button">
              Close note
            </button>
            <p className="gb-open-kicker">Pinned note</p>
            <p className="gb-open-text" id={`${baseId}-open-title`}>
              {openNote.quote}
            </p>
            <p className="gb-open-meta">
              {openNote.guest} · {openNote.date}
            </p>
            <p className="gb-open-detail">{openNote.detail}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
