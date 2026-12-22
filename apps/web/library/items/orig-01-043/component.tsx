"use client";

import { useEffect, useId, useRef, useState } from "react";

import "./timeout-warning.css";

export type TimeoutWarningProps = {
  initialSeconds?: number;
  running?: boolean;
  title?: string;
  formName?: string;
  onKeep?: () => void;
  onClear?: () => void;
  className?: string;
};

const ringRadius = 42;
const ringLength = 2 * Math.PI * ringRadius;
const announcedTimes = new Set([60, 30, 10]);

export default function TimeoutWarning({
  initialSeconds = 60,
  running = true,
  title = "Keep your details?",
  formName = "booking notes",
  onKeep,
  onClear,
  className = "",
}: TimeoutWarningProps) {
  const initial = Math.max(5, Math.round(initialSeconds));
  const [remaining, setRemaining] = useState(initial);
  const [cleared, setCleared] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const keepRef = useRef(onKeep);
  const clearRef = useRef(onClear);
  const baseId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const titleId = `${baseId}-title`;
  const descriptionId = `${baseId}-description`;

  useEffect(() => {
    keepRef.current = onKeep;
    clearRef.current = onClear;
  }, [onKeep, onClear]);

  useEffect(() => {
    setRemaining(initial);
    setCleared(false);
    setAnnouncement("");
  }, [initial]);

  useEffect(() => {
    if (!running || cleared) return undefined;
    const timer = window.setInterval(() => {
      setRemaining((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, cleared]);

  useEffect(() => {
    if (announcedTimes.has(remaining)) {
      setAnnouncement(`Details clear in ${remaining} seconds.`);
    } else if (remaining === 0) {
      setAnnouncement("");
    }
  }, [remaining]);

  useEffect(() => {
    if (remaining === 0 && !cleared) {
      setCleared(true);
      clearRef.current?.();
    }
  }, [remaining, cleared]);

  const keepDetails = () => {
    setCleared(false);
    setRemaining(initial);
    setAnnouncement("");
    keepRef.current?.();
  };

  const clearNow = () => {
    setRemaining(0);
    setCleared(true);
    clearRef.current?.();
  };

  const progress = initial ? remaining / initial : 0;

  return (
    <section className={`twr ${className}`.trim()}>
      <div className="twr__dialog" role="dialog" aria-modal="false" aria-labelledby={titleId} aria-describedby={descriptionId}>
        <div className="twr__topline">
          <div className="twr__count" aria-hidden="true">
            <svg className="twr__ring" viewBox="0 0 100 100" focusable="false">
              <circle className="twr__ringTrack" cx="50" cy="50" r={ringRadius} />
              <circle
                className="twr__ringProgress"
                cx="50"
                cy="50"
                r={ringRadius}
                transform="rotate(-90 50 50)"
                strokeDasharray={ringLength}
                strokeDashoffset={ringLength * (1 - progress)}
              />
            </svg>
            <span className="twr__countText">
              <strong>{remaining}</strong>
              <span>s</span>
            </span>
          </div>

          <div className="twr__heading">
            <p className="twr__eyebrow">Form timeout</p>
            <h2 className="twr__title" id={titleId}>{title}</h2>
          </div>
        </div>

        {cleared ? (
          <div className="twr__cleared">
            <p id={descriptionId}>Details cleared. This form does not hold a table.</p>
            <button type="button" className="twr__button twr__button--primary" onClick={keepDetails}>
              Start again
            </button>
          </div>
        ) : (
          <>
            <p className="twr__description" id={descriptionId}>
              Your {formName} will clear in <strong>{remaining} seconds</strong>. Keep them or clear them now. This form does not hold a table.
            </p>
            <div className="twr__actions">
              <button type="button" className="twr__button twr__button--quiet" onClick={clearNow}>
                Clear now
              </button>
              <button type="button" className="twr__button twr__button--primary" onClick={keepDetails}>
                Keep my details
              </button>
            </div>
          </>
        )}
        <p className="twr__srOnly" aria-live="polite">{announcement}</p>
      </div>
    </section>
  );
}
