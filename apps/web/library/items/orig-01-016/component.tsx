"use client";

import { useEffect, useRef } from "react";
import "./waitlist-position.css";

export type WaitlistPositionProps = {
  place: number;
  estimatedMinutes: number;
  partySize?: number;
  maxPlace?: number;
  title?: string;
  note?: string;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function WaitlistPosition({
  place,
  estimatedMinutes,
  partySize = 2,
  maxPlace = 6,
  title = "Walk-in waitlist",
  note = "We will text you when your table is ready.",
}: WaitlistPositionProps) {
  const previousRef = useRef(place);
  const previous = previousRef.current;
  const rolling = place < previous;
  const progress = clamp((maxPlace - place + 1) / maxPlace, 0, 1);
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    previousRef.current = place;
  }, [place]);

  return (
    <section className="wlp" aria-label={title}>
      <div className="wlp-card">
        <div className="wlp-head">
          <div>
            <p className="wlp-label">Queue status</p>
            <h2 className="wlp-title">{title}</h2>
          </div>
          <span className="wlp-party">Party of {partySize}</span>
        </div>

        <div className="wlp-main">
          <div className="wlp-place">
            <span className="wlp-caption">Your place</span>
            <span className="wlp-roll-window" aria-hidden="true">
              {rolling ? (
                <span className="wlp-roll-track" key={`${previous}-${place}`}>
                  <span>{previous}</span>
                  <span>{place}</span>
                </span>
              ) : (
                <span className="wlp-still">{place}</span>
              )}
            </span>
            <span className="wlp-caption">in line</span>
          </div>

          <div className="wlp-dial" aria-label={`Estimated wait ${estimatedMinutes} minutes`}>
            <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
              <circle className="wlp-dial-track" cx="50" cy="50" r={radius} transform="rotate(-90 50 50)" />
              <circle
                className="wlp-dial-progress"
                cx="50"
                cy="50"
                r={radius}
                transform="rotate(-90 50 50)"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
              />
              <path className="wlp-dial-tick" d="M50 8v8M85 50h-8M50 92v-8M15 50h8" />
            </svg>
            <div className="wlp-dial-copy">
              <strong>{estimatedMinutes}</strong>
              <span>min wait</span>
            </div>
          </div>
        </div>

        <p className="wlp-note">{note}</p>
        <p className="wlp-sr-only" aria-live="polite">
          You are now number {place} in line. Estimated wait {estimatedMinutes} minutes.
        </p>
      </div>
    </section>
  );
}
