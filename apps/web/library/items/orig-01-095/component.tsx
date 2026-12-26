"use client";

import "./daily-menu-masthead.css";

export type DailyMenuMastheadProps = {
  date?: Date | string;
  startDate?: Date | string;
  locale?: string;
  title?: string;
  note?: string;
  className?: string;
};

type CalendarDay = {
  utc: number;
  iso: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function calendarDay(value?: Date | string): CalendarDay {
  let year: number;
  let month: number;
  let day: number;

  if (typeof value === "string" && /^(\d{4})-(\d{2})-(\d{2})/.test(value)) {
    const [, y, m, d] = value.match(/^(\d{4})-(\d{2})-(\d{2})/) ?? [];
    year = Number(y);
    month = Number(m) - 1;
    day = Number(d);
  } else {
    const parsed = value === undefined ? new Date() : value instanceof Date ? value : new Date(value);
    const valid = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
    year = valid.getFullYear();
    month = valid.getMonth();
    day = valid.getDate();
  }

  return {
    utc: Date.UTC(year, month, day, 12),
    iso: `${year}-${pad(month + 1)}-${pad(day)}`,
  };
}

export default function DailyMenuMasthead({
  date,
  startDate = "2024-01-01",
  locale = "en-GB",
  title = "Daily menu",
  note,
  className = "",
}: DailyMenuMastheadProps) {
  const current = calendarDay(date);
  const first = calendarDay(startDate);
  const issue = Math.max(1, Math.floor((current.utc - first.utc) / DAY_MS) + 1);
  const weekday = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    timeZone: "UTC",
  }).format(current.utc);
  const fullDate = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(current.utc);

  return (
    <section className={`dmm ${className}`.trim()} aria-label={title}>
      <div className="dmm-sheet">
        <div className="dmm-kicker">
          <span>{title}</span>
          {note && <span>{note}</span>}
        </div>
        <div className="dmm-rule dmm-rule-double" aria-hidden="true" />

        <div className="dmm-masthead">
          <p className="dmm-detail dmm-date">
            <span>Date</span>
            <time dateTime={current.iso}>{fullDate}</time>
          </p>
          <h2 className="dmm-weekday">{weekday}</h2>
          <p className="dmm-detail dmm-issue">
            <span>Issue</span>
            <strong>No. {issue}</strong>
          </p>
        </div>

        <div className="dmm-rule dmm-rule-thick" aria-hidden="true" />
        <div className="dmm-rule dmm-rule-thin" aria-hidden="true" />
      </div>
    </section>
  );
}
