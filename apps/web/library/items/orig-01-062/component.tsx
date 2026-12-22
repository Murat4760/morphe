"use client";

import { useState } from "react";
import "./past-events-strip.css";

export type PastEvent = {
  type: string;
  month: string;
  headcount: number;
  quote: string;
  imageSrc: string;
  imageAlt: string;
};

type PastEventsStripProps = {
  events: PastEvent[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  title?: string;
  className?: string;
};

function clampIndex(value: number, count: number) {
  if (!count) return 0;
  return Math.min(count - 1, Math.max(0, Math.round(value)));
}

function ArrowIcon({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
      <path
        d={direction === "previous" ? "M14.8 5.2 8 12l6.8 6.8" : "M9.2 5.2 16 12l-6.8 6.8"}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.2"
      />
    </svg>
  );
}

export default function PastEventsStrip({
  events,
  index,
  defaultIndex = 0,
  onIndexChange,
  title = "Past private events",
  className = "",
}: PastEventsStripProps) {
  const controlled = typeof index === "number";
  const [innerIndex, setInnerIndex] = useState(defaultIndex);
  const count = events.length;
  const current = clampIndex(controlled ? index : innerIndex, count);

  const goTo = (nextIndex: number) => {
    const next = clampIndex(nextIndex, count);
    if (!controlled) setInnerIndex(next);
    onIndexChange?.(next);
  };

  if (!count) {
    return (
      <section className={`pes ${className}`.trim()} aria-label={title}>
        <div className="pes-shell pes-empty">No past events are listed.</div>
      </section>
    );
  }

  return (
    <section className={`pes ${className}`.trim()} aria-label={title}>
      <div className="pes-shell" aria-roledescription="carousel">
        <div className="pes-viewport">
          <div className="pes-track" style={{ transform: `translateX(-${current * 100}%)` }}>
            {events.map((event, eventIndex) => (
              <article
                className="pes-slide"
                key={`${event.type}-${event.month}`}
                aria-label={`${eventIndex + 1} of ${count}`}
                aria-hidden={eventIndex !== current}
              >
                <img
                  className="pes-photo"
                  src={event.imageSrc}
                  alt={event.imageAlt}
                  width={1200}
                  height={900}
                  draggable={false}
                />
                <div className="pes-copy">
                  <p className="pes-type">{event.type}</p>
                  <p className="pes-meta">
                    <span>{event.month}</span>
                    <span aria-hidden="true">·</span>
                    <span>{event.headcount} guests</span>
                  </p>
                  <blockquote className="pes-quote">“{event.quote}”</blockquote>
                  <p className="pes-host">Host note</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="pes-controls">
          <output className="pes-counter" aria-live="polite" aria-label={`Event ${current + 1} of ${count}`}>
            {current + 1} / {count}
          </output>
          <div className="pes-buttons">
            <button
              type="button"
              className="pes-arrow"
              aria-label="Previous event"
              disabled={current === 0}
              onClick={() => goTo(current - 1)}
            >
              <ArrowIcon direction="previous" />
            </button>
            <button
              type="button"
              className="pes-arrow"
              aria-label="Next event"
              disabled={current === count - 1}
              onClick={() => goTo(current + 1)}
            >
              <ArrowIcon direction="next" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
