"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import VisitSummary from "./component";

type Draft = {
  date: string;
  time: string;
  guests: string;
};

const initialDraft: Draft = { date: "2027-01-08", time: "19:30", guests: "4" };
const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function visitText(draft: Draft) {
  const day = dayFormat.format(new Date(`${draft.date}T12:00:00`));
  const count = Number(draft.guests);
  return `${day} · ${draft.time} · ${count} ${count === 1 ? "guest" : "guests"}`;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [saved, setSaved] = useState(initialDraft);
  const [draft, setDraft] = useState(initialDraft);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>({});

  const openDraft = () => {
    setDraft(saved);
    setErrors({});
    setEditing(true);
  };

  const closeDraft = (next?: Draft) => {
    if (next) setSaved(next);
    setEditing(false);
    window.requestAnimationFrame(() => {
      rootRef.current?.querySelector<HTMLButtonElement>(".visit-summary button")?.focus();
    });
  };

  const saveDraft = (next = draft) => {
    const nextErrors: Partial<Record<keyof Draft, string>> = {};
    if (!next.date) nextErrors.date = "Choose a date.";
    if (!next.time) nextErrors.time = "Choose a time.";
    else if (next.time < "12:00" || next.time > "23:00") nextErrors.time = "Choose 12:00 to 23:00.";
    const guests = Number(next.guests);
    if (!Number.isInteger(guests) || guests < 1 || guests > 8) nextErrors.guests = "Choose 1 to 8 guests.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    closeDraft(next);
  };

  const actionsRef = useRef<{ open: () => void; close: (next?: Draft) => void }>({ open: () => {}, close: () => {} });

  useEffect(() => {
    actionsRef.current = { open: openDraft, close: closeDraft };
  });

  useEffect(() => {
    if (editing) dateRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const changed = { date: "2027-01-09", time: "20:00", guests: "2" };
    let cancelled = false;
    const timers = [
      window.setTimeout(() => {
        if (!cancelled) actionsRef.current.open();
      }, 500),
      window.setTimeout(() => {
        if (!cancelled) setDraft(changed);
      }, 900),
      window.setTimeout(() => {
        if (!cancelled) actionsRef.current.close(changed);
      }, 2300),
    ];
    const stop = (event: Event) => {
      if (!event.isTrusted) return;
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
    };
    const root = rootRef.current;
    root?.addEventListener("pointerdown", stop, true);
    root?.addEventListener("keydown", stop, true);
    return () => {
      cancelled = true;
      for (const timer of timers) window.clearTimeout(timer);
      root?.removeEventListener("pointerdown", stop, true);
      root?.removeEventListener("keydown", stop, true);
    };
  }, [reduced]);

  const rows = [
    { label: "Visit", value: visitText(saved) },
    { label: "Kitchen hours", value: "12:00 to 23:00" },
    { label: "Allergies", value: "One nut allergy" },
    { label: "Phone", value: "000 000 0000" },
  ];

  const field = (key: keyof Draft) => ({
    value: draft[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      setDraft((current) => ({ ...current, [key]: event.target.value }));
      setErrors((current) => ({ ...current, [key]: undefined }));
    },
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `visit-${key}-error` : undefined,
  });

  return (
    <div ref={rootRef} className={`@container flex h-full w-full items-start justify-center overflow-hidden bg-paper ${reduced ? "is-reduced" : ""}`}>
      <style>{`
        .visit-stage {
          position: relative;
          width: 92cqw;
          margin-top: 5cqw;
        }
        .visit-summary {
          box-shadow: 0 1cqw 3cqw rgba(20,24,26,0.08);
        }
        .is-editing .visit-summary {
          min-height: 45cqw;
        }
        .visit-summary > div:first-child {
          gap: 2cqw !important;
          padding: 1.2cqw 3cqw !important;
        }
        .visit-summary h2 {
          font-size: 5cqw !important;
          line-height: 1.1 !important;
        }
        .visit-summary > div:first-child button {
          min-height: 7cqw !important;
          padding-block: 0.5cqw !important;
          padding-inline: 1cqw !important;
          font-size: 4cqw !important;
          line-height: 1 !important;
        }
        .visit-summary dl > div {
          grid-template-columns: minmax(0, 31%) minmax(0, 1fr) !important;
          gap: 0 2cqw !important;
          padding: 1.05cqw 3cqw !important;
        }
        .visit-summary dt,
        .visit-summary dd {
          font-size: 4cqw !important;
          line-height: 1.2 !important;
        }
        .visit-summary dd {
          grid-column: 2 !important;
        }
        .is-editing .visit-summary dl > div:nth-child(n+2) {
          visibility: hidden;
        }
        .draft-form {
          position: absolute;
          inset-inline: 0;
          top: 16.5cqw;
          bottom: 0;
          z-index: 2;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          align-content: start;
          gap: 0.8cqw 2cqw;
          border-top: 1px solid #e5e7eb;
          background: white;
          padding: 1cqw 3cqw;
          animation-name: draft-in;
          animation-duration: 320ms;
          animation-timing-function: cubic-bezier(.2,.8,.2,1);
          animation-fill-mode: both;
        }
        .is-reduced .draft-form {
          animation-name: none;
          animation-duration: 1ms;
        }
        @keyframes draft-in {
          from { opacity: 0; transform: translateY(4cqw); }
          to { opacity: 1; transform: translateY(0); }
        }
        .draft-form label {
          display: block;
          margin-bottom: 0.4cqw;
          color: #374151;
          font-size: 3.4cqw;
          font-weight: 600;
          line-height: 1.1;
        }
        .draft-form input {
          width: 100%;
          min-height: 5.8cqw;
          border: 1px solid #9ca3af;
          border-radius: 0.9cqw;
          background: white;
          color: #111827;
          font-size: 3.8cqw;
          line-height: 1;
          padding-inline: 1cqw;
        }
        .draft-form input:focus-visible {
          outline: 2px solid #4f46e5;
          outline-offset: 1px;
        }
        .draft-form input[aria-invalid="true"] {
          border-color: #b91c1c;
        }
        .draft-actions {
          display: flex;
          align-items: end;
          justify-content: end;
          gap: 1cqw;
        }
        .draft-actions button {
          min-height: 5.8cqw;
          border-radius: 0.9cqw;
          padding-inline: 1.8cqw;
          font-size: 3.7cqw;
          font-weight: 600;
          line-height: 1;
        }
        .draft-actions button[type="submit"] {
          background: #111827;
          color: white;
        }
        .draft-actions button[type="button"] {
          border: 1px solid #9ca3af;
          background: white;
          color: #374151;
        }
        .draft-error {
          grid-column: 1 / -1;
          margin: 0;
          color: #b91c1c;
          font-size: 3.3cqw;
          line-height: 1.1;
        }
      `}</style>
      <div className={`visit-stage ${editing ? "is-editing" : ""}`}>
        <VisitSummary title="Visit details" rows={rows} onEdit={openDraft} />
        {editing ? (
          <form
            className="draft-form"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              saveDraft();
            }}
          >
            <div>
              <label htmlFor="visit-date">Date</label>
              <input ref={dateRef} id="visit-date" name="visit-date" type="date" autoComplete="off" min="2027-01-01" {...field("date")} />
              {errors.date ? <p className="draft-error" id="visit-date-error">{errors.date}</p> : null}
            </div>
            <div>
              <label htmlFor="visit-time">Time</label>
              <input id="visit-time" name="visit-time" type="time" autoComplete="off" min="12:00" max="23:00" {...field("time")} />
              {errors.time ? <p className="draft-error" id="visit-time-error">{errors.time}</p> : null}
            </div>
            <div>
              <label htmlFor="visit-guests">Guests</label>
              <input id="visit-guests" name="visit-guests" type="number" inputMode="numeric" autoComplete="off" min="1" max="8" step="1" {...field("guests")} />
              {errors.guests ? <p className="draft-error" id="visit-guests-error">{errors.guests}</p> : null}
            </div>
            <div className="draft-actions">
              <button type="button" onClick={() => closeDraft()}>Cancel</button>
              <button type="submit">Save</button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}

