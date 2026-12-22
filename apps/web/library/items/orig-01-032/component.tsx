"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./timecoded-review-notes.css";

export type TimecodedNote = {
  id: string;
  time: number;
  text: string;
  resolved?: boolean;
};

export type TimecodedFrame = {
  src: string;
  alt?: string;
};

type TimecodedReviewNotesProps = {
  initialNotes: TimecodedNote[];
  frames?: TimecodedFrame[];
  duration?: number;
  frameRate?: number;
  title?: string;
  newNoteText?: string;
  autoDemo?: boolean;
  className?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const pad = (value: number) => String(value).padStart(2, "0");

function timecode(time: number, frameRate: number) {
  const frames = Math.max(0, Math.round(time * frameRate));
  const totalSeconds = Math.floor(frames / frameRate);
  return `${pad(Math.floor(totalSeconds / 60))}:${pad(totalSeconds % 60)}:${pad(frames % frameRate)}`;
}

function sortedNotes(notes: TimecodedNote[], duration: number) {
  return notes
    .filter((note) => note.id && note.text)
    .map((note) => ({ ...note, time: clamp(note.time, 0, duration) }))
    .sort((a, b) => a.time - b.time || a.id.localeCompare(b.id));
}

export default function TimecodedReviewNotes({
  initialNotes,
  frames = [],
  duration = 12,
  frameRate = 24,
  title = "Promo review notes",
  newNoteText = "Check this frame",
  autoDemo = false,
  className = "",
}: TimecodedReviewNotesProps) {
  const safeDuration = Math.max(1, duration);
  const safeFrameRate = Math.max(1, Math.round(frameRate));
  const startingNotes = useMemo(() => sortedNotes(initialNotes, safeDuration), [initialNotes, safeDuration]);
  const [notes, setNotes] = useState<TimecodedNote[]>(() => startingNotes);
  const [currentTime, setCurrentTime] = useState(() => startingNotes[0]?.time ?? 0);
  const [selectedId, setSelectedId] = useState(() => startingNotes[0]?.id ?? "");
  const [announcement, setAnnouncement] = useState("");
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const nextIdRef = useRef(startingNotes.length + 1);
  const orderedNotes = useMemo(() => sortedNotes(notes, safeDuration), [notes, safeDuration]);
  const selectedNote = orderedNotes.find((note) => note.id === selectedId) ?? orderedNotes[0] ?? null;
  const totalFrames = Math.max(1, Math.round(safeDuration * safeFrameRate));
  const currentFrame = clamp(Math.round(currentTime * safeFrameRate), 0, totalFrames);
  const currentTimecode = timecode(currentTime, safeFrameRate);

  const chooseNote = (note: TimecodedNote) => {
    setSelectedId(note.id);
    setCurrentTime(note.time);
    setAnnouncement(`${timecode(note.time, safeFrameRate)} selected`);
  };

  const setResolved = (id: string, resolved: boolean) => {
    setNotes((current) => current.map((note) => (note.id === id ? { ...note, resolved } : note)));
    const note = notes.find((entry) => entry.id === id);
    if (note) setAnnouncement(`${timecode(note.time, safeFrameRate)} ${resolved ? "resolved" : "reopened"}`);
  };

  const addNote = () => {
    const id = `local-${nextIdRef.current}`;
    nextIdRef.current += 1;
    const note = { id, time: currentTime, text: newNoteText, resolved: false };
    setNotes((current) => [...current, note]);
    setSelectedId(id);
    setAnnouncement(`Note added at ${currentTimecode}`);
  };

  useEffect(() => {
    if (!autoDemo || startingNotes.length === 0) return undefined;
    const first = startingNotes[0];
    const second = startingNotes[1] ?? first;
    const timers = [
      window.setTimeout(() => {
        setSelectedId(second.id);
        setCurrentTime(second.time);
      }, 300),
      window.setTimeout(() => {
        setNotes((current) => current.map((note) => (note.id === first.id ? { ...note, resolved: true } : note)));
      }, 760),
      window.setTimeout(() => {
        setSelectedId(first.id);
        setCurrentTime(first.time);
        setAnnouncement(`${timecode(first.time, safeFrameRate)} resolved`);
      }, 1120),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [autoDemo, startingNotes, safeFrameRate]);

  const timeFromPointer = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return currentTime;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return currentTime;
    return clamp(((clientX - rect.left) / rect.width) * safeDuration, 0, safeDuration);
  };

  const moveToTime = (time: number) => {
    const next = clamp(time, 0, safeDuration);
    setCurrentTime(next);
    setSelectedId("");
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus();
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveToTime(timeFromPointer(event.clientX));
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    event.preventDefault();
    moveToTime(timeFromPointer(event.clientX));
  };

  const endPointer = (event: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const onTrackKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 1 : 1 / safeFrameRate;
    let next: number | null = null;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = currentTime - step;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = currentTime + step;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = safeDuration;
    if (next === null) return;
    event.preventDefault();
    moveToTime(next);
  };

  const playheadPercent = clamp((currentTime / safeDuration) * 100, 0, 100);

  return (
    <section className={`mo-time-notes ${className}`} aria-label={title}>
      <div className="mo-time-notes-inner">
        <div className="mo-time-notes-head">
          <div className="mo-time-notes-heading">
            <p className="mo-time-notes-kicker">Restaurant promo</p>
            <h2 className="mo-time-notes-title">{title}</h2>
          </div>
          <output className="mo-time-notes-readout" aria-label="Current timecode">
            {currentTimecode}
          </output>
        </div>

        <div
          ref={trackRef}
          className="mo-time-notes-track"
          role="slider"
          tabIndex={0}
          aria-label="Mini playhead"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={totalFrames}
          aria-valuenow={currentFrame}
          aria-valuetext={currentTimecode}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onKeyDown={onTrackKeyDown}
        >
          <div className="mo-time-notes-strip" aria-hidden="true">
            {frames.map((frame, index) => (
              <img key={`${frame.src}-${index}`} src={frame.src} alt="" width={1200} height={900} draggable={false} />
            ))}
          </div>
          {orderedNotes.map((note) => (
            <span
              key={note.id}
              className={`mo-time-notes-pin ${note.resolved ? "is-resolved" : ""} ${note.id === selectedNote?.id ? "is-selected" : ""}`}
              style={{ left: `${(note.time / safeDuration) * 100}%` }}
              aria-hidden="true"
            />
          ))}
          <span className="mo-time-notes-playhead" style={{ left: `${playheadPercent}%` }} aria-hidden="true" />
        </div>

        <div className="mo-time-notes-chips" aria-label="Notes by timecode">
          {orderedNotes.map((note) => (
            <button
              key={note.id}
              type="button"
              className={`mo-time-notes-chip ${note.id === selectedNote?.id ? "is-selected" : ""} ${note.resolved ? "is-resolved" : ""}`}
              aria-pressed={note.id === selectedNote?.id}
              onClick={() => chooseNote(note)}
            >
              {timecode(note.time, safeFrameRate)}
            </button>
          ))}
        </div>

        <div className="mo-time-notes-detail">
          {selectedNote ? (
            <div className={`mo-time-notes-note ${selectedNote.resolved ? "is-resolved" : ""}`}>
              <span className="mo-time-notes-note-time">{timecode(selectedNote.time, safeFrameRate)}</span>
              <p>{selectedNote.text}</p>
            </div>
          ) : (
            <div className="mo-time-notes-note">
              <span className="mo-time-notes-note-time">{currentTimecode}</span>
              <p>No note at this frame.</p>
            </div>
          )}
          <div className="mo-time-notes-actions">
            <button type="button" className="mo-time-notes-action" onClick={addNote}>
              Add note
            </button>
            {selectedNote && (
              <button type="button" className="mo-time-notes-action" onClick={() => setResolved(selectedNote.id, !selectedNote.resolved)}>
                {selectedNote.resolved ? "Reopen" : "Resolve"}
              </button>
            )}
          </div>
        </div>
        <p className="mo-time-notes-live" aria-live="polite">
          {announcement}
        </p>
      </div>
    </section>
  );
}
