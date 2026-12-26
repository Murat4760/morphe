"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

import "./running-late-reply.css";

export type RunningLateReplyProps = {
  bookingTime?: string;
  partyLabel?: string;
  holdMinutes?: number;
  lateOptions?: number[];
  nextAvailableTime?: string;
  locale?: string;
  autoDemo?: boolean;
  onReply?: (minutes: number) => void;
  className?: string;
};

const defaultLateOptions = [10, 15, 20];

function minutesOf(time: string | undefined, fallback: number) {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time ?? "");
  if (!match) return fallback;
  return Number(match[1]) * 60 + Number(match[2]);
}

function clockTime(totalMinutes: number, locale: string) {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const date = new Date(Date.UTC(2024, 0, 1, Math.floor(wrapped / 60), wrapped % 60));
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(date);
}

export default function RunningLateReply({
  bookingTime = "19:30",
  partyLabel = "two guests",
  holdMinutes = 15,
  lateOptions = defaultLateOptions,
  nextAvailableTime = "20:15",
  locale = "en-GB",
  autoDemo = false,
  onReply,
  className = "",
}: RunningLateReplyProps) {
  const options = useMemo(
    () => [...new Set(lateOptions.filter((minutes) => Number.isFinite(minutes) && minutes > 0))].sort((a, b) => a - b),
    [lateOptions],
  );
  const initialIndex = Math.max(0, options.findIndex((minutes) => minutes >= holdMinutes));
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const activeIndex = options.length ? Math.min(selectedIndex, options.length - 1) : -1;
  const selectedMinutes = activeIndex >= 0 ? options[activeIndex] : 0;
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const interrupted = useRef(false);

  useEffect(() => {
    if (!autoDemo || options.length < 2) return undefined;
    const target = options.findIndex((minutes) => minutes > holdMinutes);
    if (target < 0 || target === activeIndex) return undefined;
    const timer = window.setTimeout(() => {
      if (!interrupted.current) {
        setSelectedIndex(target);
        onReply?.(options[target]);
      }
    }, 520);
    return () => window.clearTimeout(timer);
  }, [autoDemo, activeIndex, holdMinutes, onReply, options]);

  if (!options.length) {
    return (
      <section className={`rlr ${className}`.trim()} aria-label="Running late reply">
        <p className="rlr-empty">No late choices are listed.</p>
      </section>
    );
  }

  const bookingMinutes = minutesOf(bookingTime, 19 * 60 + 30);
  const nextMinutes = minutesOf(nextAvailableTime, -1);
  const held = selectedMinutes <= holdMinutes;
  const arrivalMinutes = bookingMinutes + selectedMinutes;
  const holdUntil = clockTime(bookingMinutes + holdMinutes, locale);
  const bookingClock = clockTime(bookingMinutes, locale);
  const nextClock = nextMinutes >= 0 ? clockTime(nextMinutes, locale) : "";
  const answerTitle = held
    ? `Table kept until ${holdUntil}`
    : `${bookingClock} cannot be held for ${selectedMinutes} minutes`;
  const answerDetail = held
    ? `Arrive by ${clockTime(arrivalMinutes, locale)} and the booking stays as it is.`
    : nextClock
      ? `The next free time is ${nextClock}.`
      : "No later free time is listed.";

  const choose = (index: number, user = false) => {
    if (user) interrupted.current = true;
    const wrapped = ((index % options.length) + options.length) % options.length;
    setSelectedIndex(wrapped);
    onReply?.(options[wrapped]);
  };

  const moveByKey = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = activeIndex + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = activeIndex - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = options.length - 1;
    if (next === null) return;
    event.preventDefault();
    choose(next, true);
    const wrapped = ((next % options.length) + options.length) % options.length;
    buttonRefs.current[wrapped]?.focus();
  };

  return (
    <section className={`rlr ${className}`.trim()} aria-label="Running late reply">
      <div className="rlr-card">
        <div className="rlr-head">
          <h2>Running late?</h2>
          <p>
            Today · {bookingClock} · {partyLabel}
          </p>
        </div>

        <div className="rlr-choices" role="radiogroup" aria-label="How late will you be?" onKeyDown={moveByKey}>
          {options.map((minutes, index) => {
            const selected = index === activeIndex;
            return (
              <button
                key={minutes}
                ref={(element) => {
                  buttonRefs.current[index] = element;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${minutes} minutes late`}
                tabIndex={selected ? 0 : -1}
                className="rlr-choice"
                data-selected={selected}
                onClick={() => choose(index, true)}
              >
                <strong>{minutes}</strong>
                <span>min</span>
              </button>
            );
          })}
        </div>

        <div className="rlr-live" aria-live="polite" aria-atomic="true">
          <div className="rlr-answer" data-held={held} key={`${selectedMinutes}-${held}`}>
            <strong>{answerTitle}</strong>
            <span>{answerDetail}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
