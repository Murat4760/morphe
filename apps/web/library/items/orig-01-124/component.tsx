"use client";

import "./menu-freshness-line.css";

export type MenuFreshnessLineProps = {
  checkedAt: string | Date;
  now?: string | Date;
  staleAfterHours?: number;
  locale?: string;
  className?: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function toDate(value: string | Date) {
  return value instanceof Date ? value : new Date(value);
}

function dayStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function formatAge(days: number, locale: string) {
  return new Intl.RelativeTimeFormat(locale, { numeric: "always", style: "long" }).format(-days, "day");
}

export default function MenuFreshnessLine({
  checkedAt,
  now,
  staleAfterHours = 72,
  locale = "en-GB",
  className = "",
}: MenuFreshnessLineProps) {
  const checked = toDate(checkedAt);
  const reference = now === undefined ? new Date() : toDate(now);
  if (Number.isNaN(checked.getTime()) || Number.isNaN(reference.getTime())) {
    return <p className={`mfl ${className}`.trim()}>Menu check date unavailable.</p>;
  }

  const days = Math.max(0, Math.round((dayStart(reference) - dayStart(checked)) / DAY_MS));
  const ageMs = reference.getTime() - checked.getTime();
  const stale = ageMs > Math.max(0, staleAfterHours) * 60 * 60 * 1000;
  const time = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(checked);
  const fullDate = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(checked);

  let text: string;
  if (stale) text = `Prices last checked ${formatAge(days, locale)}, please ask`;
  else if (days === 0) text = `Prices checked today at ${time}`;
  else if (days === 1) text = `Prices checked yesterday at ${time}`;
  else text = `Prices checked ${formatAge(days, locale)}`;

  return (
    <p className={`mfl ${className}`.trim()} data-state={stale ? "stale" : "fresh"}>
      <svg className="mfl__icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        {stale ? (
          <>
            <path d="M8 2.2 14.7 13.4H1.3L8 2.2Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M8 6.3v3.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="8" cy="11.5" r="0.8" fill="currentColor" />
          </>
        ) : (
          <>
            <circle cx="8" cy="8" r="6.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m5.2 8.1 1.8 1.8 3.8-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
      <span className="mfl__text">
        <span className="mfl__main">{text}</span>
        <time className="mfl__date" dateTime={checked.toISOString()}>
          {fullDate}
        </time>
      </span>
    </p>
  );
}
