"use client";

import { useId, useState, type CSSProperties } from "react";

import "./lead-time-planner.css";

export type LeadTimeItem = {
  id: string;
  name: string;
  leadDays: number;
};

type LeadTimePlannerProps = {
  items: LeadTimeItem[];
  todayIso: string;
  closedWeekdays?: number[];
  eventDateIso?: string;
  defaultEventDateIso?: string;
  onEventDateChange?: (isoDate: string) => void;
  className?: string;
};

const dayMs = 24 * 60 * 60 * 1000;
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
});
const longDateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

function parseIsoDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

function addDays(date: Date, count: number) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + count);
  return next;
}

function dayNumber(date: Date) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayMs);
}

function sameDay(first: Date, second: Date) {
  return dayNumber(first) === dayNumber(second);
}

function deadlineFor(eventDate: Date, leadDays: number, closed: Set<number>) {
  let cursor = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
  let openDays = 0;
  while (openDays < Math.max(0, leadDays)) {
    cursor = addDays(cursor, -1);
    if (!closed.has(cursor.getDay())) openDays += 1;
  }
  return cursor;
}

function positionFor(date: Date, eventDate: Date, spanDays: number) {
  const beforeEvent = dayNumber(eventDate) - dayNumber(date);
  return Math.max(0, Math.min(100, 100 - (beforeEvent / Math.max(1, spanDays)) * 100));
}

function pluralDays(count: number) {
  return `${count} day${count === 1 ? "" : "s"}`;
}

export default function LeadTimePlanner({
  items,
  todayIso,
  closedWeekdays = [],
  eventDateIso,
  defaultEventDateIso,
  onEventDateChange,
  className = "",
}: LeadTimePlannerProps) {
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const controlled = eventDateIso !== undefined;
  const [internalDate, setInternalDate] = useState(defaultEventDateIso ?? eventDateIso ?? "");
  const value = controlled ? eventDateIso : internalDate;
  const today = parseIsoDate(todayIso);
  const eventDate = parseIsoDate(value);
  const closed = new Set(closedWeekdays.filter((day) => day >= 0 && day <= 6));

  let error = "";
  if (!today) error = "The planner reference date is not valid.";
  else if (!value) error = "Enter an event date.";
  else if (!eventDate) error = "Use a real calendar date.";
  else if (dayNumber(eventDate) < dayNumber(today)) error = "Choose today or a later date.";

  const ready = Boolean(today && eventDate && !error);
  const plans = ready && today && eventDate
    ? items.map((item) => {
        const deadline = deadlineFor(eventDate, item.leadDays, closed);
        const late = dayNumber(deadline) < dayNumber(today);
        const orderToday = sameDay(deadline, today);
        return { item, deadline, late, orderToday };
      })
    : [];
  const spanDays = ready && eventDate && today
    ? Math.max(
        1,
        ...plans.map((plan) => dayNumber(eventDate) - dayNumber(plan.deadline)),
        dayNumber(eventDate) - dayNumber(today),
      )
    : 1;
  const scaleStart = ready && eventDate ? addDays(eventDate, -spanDays) : null;
  const scaleDays = scaleStart ? Array.from({ length: spanDays + 1 }, (_, index) => addDays(scaleStart, index)) : [];

  const changeDate = (nextValue: string) => {
    if (!controlled) setInternalDate(nextValue);
    onEventDateChange?.(nextValue);
  };

  return (
    <section className={`ltp ${className}`.trim()} aria-label="Lead time planner">
      <div className="ltp__card">
        <div className="ltp__field">
          <label htmlFor={inputId}>Event date</label>
          <input
            id={inputId}
            name="event-date"
            type="date"
            autoComplete="off"
            value={value}
            min={todayIso}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => changeDate(event.target.value)}
          />
        </div>
        {error ? (
          <p className="ltp__error" id={errorId} role="alert">
            {error}
          </p>
        ) : null}

        {ready && eventDate && today ? (
          <ol className="ltp__plans" aria-label={`Order deadlines working back from ${longDateFormat.format(eventDate)}`}>
            {plans.map((plan) => {
              const position = eventDate ? positionFor(plan.deadline, eventDate, spanDays) : 0;
              const markerStyle = { "--ltp-x": `${position}%` } as CSSProperties;
              const status = plan.late ? "Too late" : plan.orderToday ? "Order today" : "Order by";
              return (
                <li className="ltp__plan" data-late={plan.late} key={plan.item.id}>
                  <div className="ltp__name">
                    <strong>{plan.item.name}</strong>
                    <span>{pluralDays(plan.item.leadDays)} lead</span>
                  </div>

                  <div className="ltp__track" aria-hidden="true">
                    <span className="ltp__line" />
                    {scaleDays.map((day) => {
                      if (!closed.has(day.getDay())) return null;
                      const closedStyle = {
                        left: `${positionFor(day, eventDate, spanDays)}%`,
                        width: `${100 / Math.max(2, spanDays)}%`,
                      } as CSSProperties;
                      return <span className="ltp__closed" style={closedStyle} key={day.toISOString()} />;
                    })}
                    <span className="ltp__today" style={{ "--ltp-x": `${positionFor(today, eventDate, spanDays)}%` } as CSSProperties}>
                      <i />
                    </span>
                    <span className="ltp__event">
                      <i />
                    </span>
                    <span className="ltp__marker-position" style={markerStyle}>
                      <span className="ltp__marker" />
                    </span>
                  </div>

                  <p className="ltp__result">
                    <span>{status}</span>
                    <strong>{dateFormat.format(plan.deadline)}</strong>
                  </p>
                  <p className="sr-only">
                    {plan.item.name}, {pluralDays(plan.item.leadDays)} lead. {status} {longDateFormat.format(plan.deadline)}
                    {plan.late ? ", so this item is already too late for the chosen event date." : "."}
                  </p>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="ltp__empty">Choose a valid date to see the last order day for each item.</p>
        )}
      </div>
    </section>
  );
}
