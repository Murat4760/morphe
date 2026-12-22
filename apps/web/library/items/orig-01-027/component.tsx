"use client";

import { useEffect, useMemo, useState } from "react";

import "./hours-aware-contact-switch.css";

export type ContactHoursWindow = {
  day: number;
  start: string;
  end: string;
};

type HoursAwareContactSwitchProps = {
  windows: ContactHoursWindow[];
  phoneNumber: string;
  callHref: string;
  messageHref: string;
  timeZone?: string;
  timeZoneLabel?: string;
  time?: Date;
  locale?: string;
  title?: string;
  className?: string;
};

type WindowMinutes = ContactHoursWindow & {
  startMinutes: number;
  endMinutes: number;
};

type ZonedParts = {
  day: number;
  hour: number;
  minute: number;
  minuteOfDay: number;
};

const weekdayIndexes: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function parseClock(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return hour * 60 + minute;
}

function clockText(minutes: number) {
  const hour = Math.floor(minutes / 60) % 24;
  const minute = minutes % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function zonedParts(date: Date, timeZone: string): ZonedParts {
  const read = (formatter: Intl.DateTimeFormat): ZonedParts => {
    const parts = formatter.formatToParts(date);
    const weekday = parts.find((part) => part.type === "weekday")?.value ?? "Sun";
    const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0) % 24;
    const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
    const day = weekdayIndexes[weekday] ?? 0;
    return { day, hour, minute, minuteOfDay: hour * 60 + minute };
  };

  try {
    return read(
      new Intl.DateTimeFormat("en-GB", {
        timeZone,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }),
    );
  } catch {
    return read(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "UTC",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }),
    );
  }
}

function activeWindow(windows: WindowMinutes[], day: number, minute: number) {
  return windows.find((window) => {
    if (window.endMinutes > window.startMinutes) {
      return window.day === day && minute >= window.startMinutes && minute < window.endMinutes;
    }
    return (
      (window.day === day && minute >= window.startMinutes) ||
      ((window.day + 1) % 7 === day && minute < window.endMinutes)
    );
  });
}

function nextWindow(windows: WindowMinutes[], day: number, minute: number) {
  let best: { window: WindowMinutes; away: number; dayOffset: number } | null = null;
  for (const window of windows) {
    const dayDiff = (window.day - day + 7) % 7;
    let away = dayDiff * 1440 + window.startMinutes - minute;
    if (away <= 0) away += 10080;
    const dayOffset = Math.floor((minute + away) / 1440);
    if (!best || away < best.away) best = { window, away, dayOffset };
  }
  return best;
}

function weekdayName(day: number, locale: string) {
  return new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2024, 0, 7 + day)),
  );
}

export default function HoursAwareContactSwitch({
  windows,
  phoneNumber,
  callHref,
  messageHref,
  timeZone = "UTC",
  timeZoneLabel = "restaurant time",
  time,
  locale = "en-GB",
  title = "Contact",
  className = "",
}: HoursAwareContactSwitchProps) {
  const [clock, setClock] = useState<Date | null>(time ?? null);

  useEffect(() => {
    if (time) return undefined;
    setClock(new Date());
    const timer = window.setInterval(() => setClock(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, [time]);

  const validWindows = useMemo<WindowMinutes[]>(
    () =>
      windows
        .map((window) => {
          const startMinutes = parseClock(window.start);
          const endMinutes = parseClock(window.end);
          if (!Number.isInteger(window.day) || window.day < 0 || window.day > 6 || startMinutes === null || endMinutes === null) {
            return null;
          }
          return { ...window, startMinutes, endMinutes };
        })
        .filter((window): window is WindowMinutes => window !== null)
        .sort((a, b) => a.day - b.day || a.startMinutes - b.startMinutes),
    [windows],
  );

  const effectiveTime = time ?? clock;
  const parts = effectiveTime ? zonedParts(effectiveTime, timeZone) : null;
  const active = parts ? activeWindow(validWindows, parts.day, parts.minuteOfDay) : undefined;
  const next = parts && !active ? nextWindow(validWindows, parts.day, parts.minuteOfDay) : null;
  const open = Boolean(active);

  let detail = "Phone hours are being read.";
  if (parts && active) detail = `Open for calls until ${clockText(active.endMinutes)}.`;
  else if (parts && next) {
    const dayLabel =
      next.dayOffset === 0 ? "today" : next.dayOffset === 1 ? "tomorrow" : weekdayName((parts.day + next.dayOffset) % 7, locale);
    detail = `Phone hours ${dayLabel}: ${clockText(next.window.startMinutes)} to ${clockText(next.window.endMinutes)}.`;
  } else if (parts) detail = "No phone hours published.";

  const state = !parts ? "Reading the clock" : open ? "Phone lines open" : "Phone lines closed";
  const actionLabel = !parts ? "Checking hours…" : open ? "Call now" : "Send a message";
  const href = open ? callHref : messageHref;
  const now = parts ? clockText(parts.minuteOfDay) : null;

  return (
    <section className={`hours-contact-switch ${className}`.trim()} aria-label={title} data-open={open}>
      <div className="hours-contact-switch__top">
        <p className="hours-contact-switch__eyebrow">{title}</p>
        <p className="hours-contact-switch__state" role="status">
          {state}
        </p>
      </div>

      <a className="hours-contact-switch__action" href={href} aria-live="polite">
        <span key={open ? "call" : "message"} className="hours-contact-switch__action-label">
          {actionLabel}
        </span>
      </a>

      <p className="hours-contact-switch__detail">{detail}</p>
      <p className="hours-contact-switch__meta">
        <span translate="no">{phoneNumber}</span>
        {now && <span> · now {now}</span>}
        <span> · {timeZoneLabel}</span>
      </p>
    </section>
  );
}
