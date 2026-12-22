"use client";

import { useId, useMemo, useState } from "react";

import "./margin-note-story.css";

export type MarginNote = {
  id: string;
  label: string;
  text: string;
};

export type MarginNotePart = {
  text?: string;
  note?: string;
};

type MarginNoteStoryProps = {
  eyebrow?: string;
  title: string;
  parts: MarginNotePart[];
  notes: MarginNote[];
  activeNote?: string | null;
  defaultActiveNote?: string | null;
  onActiveNoteChange?: (id: string | null) => void;
  className?: string;
};

export default function MarginNoteStory({
  eyebrow,
  title,
  parts,
  notes,
  activeNote,
  defaultActiveNote = null,
  onActiveNoteChange,
  className = "",
}: MarginNoteStoryProps) {
  const baseId = useId();
  const [innerActive, setInnerActive] = useState<string | null>(defaultActiveNote);
  const active = activeNote === undefined ? innerActive : activeNote;
  const noteNumbers = useMemo(() => new Map(notes.map((note, index) => [note.id, index + 1])), [notes]);
  const noteById = useMemo(() => new Map(notes.map((note) => [note.id, note])), [notes]);

  const choose = (id: string) => {
    const next = active === id ? null : id;
    if (activeNote === undefined) setInnerActive(next);
    onActiveNoteChange?.(next);
  };

  const renderNoteMark = (noteId: string, key: string) => {
    const note = noteById.get(noteId);
    const number = noteNumbers.get(noteId);
    if (!note || !number) return null;
    const open = active === noteId;
    const panelId = `${baseId}-note-${noteId}`;
    return (
      <span className="margin-note-story__reference-wrap" key={key}>
        <button
          type="button"
          className="margin-note-story__reference"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`Note ${number}: ${note.label}`}
          onClick={() => choose(noteId)}
        >
          {number}
        </button>
        <span
          id={panelId}
          className={`margin-note-story__inline-note ${open ? "is-open" : ""}`.trim()}
          aria-hidden={!open}
        >
          <span className="margin-note-story__inline-label">{note.label}</span>
          <span className="margin-note-story__inline-text">{note.text}</span>
        </span>
      </span>
    );
  };

  return (
    <section className={`margin-note-story ${className}`.trim()} aria-labelledby={`${baseId}-title`}>
      <div className="margin-note-story__header">
        {eyebrow && <p className="margin-note-story__eyebrow">{eyebrow}</p>}
        <h2 id={`${baseId}-title`} className="margin-note-story__title">
          {title}
        </h2>
      </div>

      <div className="margin-note-story__body">
        <p className="margin-note-story__story">
          {parts.map((part, index) => {
            const key = `part-${index}`;
            return (
              <span className="margin-note-story__part" key={key}>
                {part.text}
                {part.note ? renderNoteMark(part.note, `${key}-note`) : null}
              </span>
            );
          })}
        </p>

        <aside className="margin-note-story__margin" aria-label="Margin notes">
          {notes.map((note, index) => {
            const open = active === note.id;
            return (
              <button
                type="button"
                className="margin-note-story__margin-note"
                data-active={open ? "true" : "false"}
                key={note.id}
                onClick={() => choose(note.id)}
                aria-pressed={open}
              >
                <span className="margin-note-story__margin-number" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="margin-note-story__margin-copy">
                  <span className="margin-note-story__margin-label">{note.label}</span>
                  <span className="margin-note-story__margin-text">{note.text}</span>
                </span>
              </button>
            );
          })}
        </aside>
      </div>
    </section>
  );
}
