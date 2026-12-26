"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import "./what-happens-next.css";

type DateInput = string | number | Date;

type BookingNextStepsProps = {
  bookingTime: DateInput;
  createdAt?: DateInput;
  now?: DateInput;
  holdMinutes?: number;
  reminderHour?: number;
  bookingLabel?: string;
  locale?: string;
  className?: string;
};

type Step = {
  id: "confirmation" | "reminder" | "arrival" | "hold";
  title: string;
  at: Date;
};

function usePreviewReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function readDate(value: DateInput | undefined) {
  if (value === undefined) return null;
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export default function BookingNextSteps({
  bookingTime,
  createdAt,
  now,
  holdMinutes = 15,
  reminderHour = 10,
  bookingLabel = "Table booking",
  locale = "en-GB",
  className = "",
}: BookingNextStepsProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);
  const [clock, setClock] = useState(() => Date.now());

  useEffect(() => {
    if (now !== undefined) return undefined;
    const timer = window.setInterval(() => setClock(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [now]);

  const booking = readDate(bookingTime);
  const effectiveNow = readDate(now) ?? new Date(clock);
  const created = readDate(createdAt) ?? effectiveNow;

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
    [locale],
  );
  const timeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
    [locale],
  );

  if (!booking) {
    return (
      <section ref={rootRef} className={`whn ${className}`.trim()} aria-label="What happens next">
        <div className="whn-card">
          <p className="whn-empty">The booking time is not available.</p>
        </div>
      </section>
    );
  }

  const reminder = new Date(booking.getTime());
  reminder.setDate(reminder.getDate() - 1);
  reminder.setHours(reminderHour, 0, 0, 0);

  const steps: Step[] = [
    { id: "confirmation", title: "Confirmation", at: created },
    { id: "reminder", title: "Reminder", at: reminder },
    { id: "arrival", title: "Arrive by", at: booking },
    { id: "hold", title: "Table kept", at: new Date(booking.getTime() + holdMinutes * 60_000) },
  ];

  const formatWhen = (date: Date) => {
    const days = Math.round((startOfDay(date) - startOfDay(effectiveNow)) / 86_400_000);
    const time = timeFormatter.format(date);
    if (days === 0) return `Today, ${time}`;
    if (days === 1) return `Tomorrow, ${time}`;
    if (days === -1) return `Yesterday, ${time}`;
    return `${dateFormatter.format(date)}, ${time}`;
  };

  const firstFuture = steps.findIndex((step) => step.at.getTime() > effectiveNow.getTime());

  return (
    <section
      ref={rootRef}
      className={`whn ${className}`.trim()}
      data-motion={reduced === false ? "full" : "reduced"}
      aria-label="What happens next"
    >
      <div className="whn-card">
        <header className="whn-head">
          <div className="whn-heading">
            <p>After booking</p>
            <h2>What happens next</h2>
          </div>
          <p className="whn-booking">{bookingLabel}</p>
        </header>

        <ol className="whn-list">
          {steps.map((step, index) => {
            const done = step.at.getTime() <= effectiveNow.getTime();
            const next = !done && index === firstFuture;
            const state = done ? "Done" : next ? "Next" : "Later";
            return (
              <li className="whn-step" data-done={done} data-next={next} key={step.id} style={{ "--step-index": index } as CSSProperties}>
                <span className="whn-marker" aria-hidden="true">
                  {done ? "✓" : index + 1}
                </span>
                <span className="whn-copy">
                  <strong>{step.title}</strong>
                  <span>{formatWhen(step.at)}</span>
                </span>
                <span className="whn-state">{state}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
