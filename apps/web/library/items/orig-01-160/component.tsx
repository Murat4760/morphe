"use client";

import { useMemo, type CSSProperties } from "react";

import "./reply-by-estimate.css";

type ReplyByEstimateProps = {
  officeDays: number[];
  sentAt: string | Date;
  replyHours: number;
  locale?: string;
  title?: string;
  className?: string;
};

export type ReplyEstimate = {
  due: Date;
  sent: Date;
  skippedDays: number[];
  officeDays: number[];
};

const mondayFirst = [1, 2, 3, 4, 5, 6, 0];

function usableDay(day: number) {
  return Number.isInteger(day) && day >= 0 && day <= 6;
}

function normalizedDays(days: number[]) {
  return mondayFirst.filter((day) => days.includes(day));
}

function nextMidnight(date: Date) {
  const next = new Date(date);
  next.setHours(24, 0, 0, 0);
  return next;
}

export function calculateReplyEstimate(sentAt: string | Date, replyHours: number, days: number[]): ReplyEstimate | null {
  const sent = sentAt instanceof Date ? new Date(sentAt.getTime()) : new Date(sentAt);
  const officeDays = normalizedDays(days.filter(usableDay));
  if (!officeDays.length || !Number.isFinite(sent.getTime()) || !Number.isFinite(replyHours) || replyHours < 0) return null;

  const open = new Set(officeDays);
  const skipped = new Set<number>();
  let remaining = replyHours * 60;
  let cursor = new Date(sent);
  let guard = 0;

  while (remaining > 0.0001 && guard < 800) {
    guard += 1;
    const day = cursor.getDay();
    if (!open.has(day)) {
      skipped.add(day);
      cursor = nextMidnight(cursor);
      continue;
    }
    const close = nextMidnight(cursor);
    const available = Math.max(0, (close.getTime() - cursor.getTime()) / 60_000);
    const used = Math.min(available, remaining);
    cursor = new Date(cursor.getTime() + used * 60_000);
    remaining -= used;
  }

  while (!open.has(cursor.getDay()) && guard < 800) {
    guard += 1;
    skipped.add(cursor.getDay());
    cursor = nextMidnight(cursor);
  }

  cursor.setSeconds(0, 0);
  return {
    due: cursor,
    sent,
    skippedDays: mondayFirst.filter((day) => skipped.has(day)),
    officeDays,
  };
}

function weekday(day: number, locale: string, width: "short" | "long") {
  return new Intl.DateTimeFormat(locale, { weekday: width, timeZone: "UTC" }).format(
    new Date(Date.UTC(2024, 0, 7 + day)),
  );
}

function dayTime(date: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

function hoursText(hours: number, locale: string) {
  const amount = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(hours);
  return hours === 1 ? `${amount} hour` : `${amount} hours`;
}

function joinDays(days: number[], locale: string) {
  return days.map((day) => weekday(day, locale, "long")).join(", ");
}

export default function ReplyByEstimate({
  officeDays,
  sentAt,
  replyHours,
  locale = "en-GB",
  title = "Reply estimate",
  className = "",
}: ReplyByEstimateProps) {
  const estimate = useMemo(
    () => calculateReplyEstimate(sentAt, replyHours, officeDays),
    [sentAt, replyHours, officeDays],
  );

  if (!estimate) {
    return (
      <section className={`rbe ${className}`.trim()} aria-label={title}>
        <div className="rbe-card rbe-card-empty">
          <p>{title} unavailable. Office days are not published.</p>
        </div>
      </section>
    );
  }

  const open = new Set(estimate.officeDays);
  const skipped = new Set(estimate.skippedDays);
  const skipText = estimate.skippedDays.length
    ? `Skipped ${joinDays(estimate.skippedDays, locale)}: office closed.`
    : "No closed office days crossed.";

  return (
    <section className={`rbe ${className}`.trim()} aria-label={title}>
      <div className="rbe-card">
        <div className="rbe-top rbe-motion" style={{ "--rbe-delay": "0ms" } as CSSProperties}>
          <p className="rbe-kicker">{title}</p>
          <p className="rbe-kind">after your enquiry</p>
        </div>

        <div className="rbe-result rbe-motion" style={{ "--rbe-delay": "90ms" } as CSSProperties} aria-live="polite">
          <span className="rbe-label">Answer due</span>
          <time className="rbe-due" dateTime={estimate.due.toISOString()}>
            {dayTime(estimate.due, locale)}
          </time>
        </div>

        <p className="rbe-sum rbe-motion" style={{ "--rbe-delay": "160ms" } as CSSProperties}>
          Sent {dayTime(estimate.sent, locale)} · usual reply {hoursText(replyHours, locale)}
        </p>

        <div className="rbe-week rbe-motion" style={{ "--rbe-delay": "230ms" } as CSSProperties} role="list" aria-label="Office days">
          {mondayFirst.map((day) => {
            const isOpen = open.has(day);
            const isSkipped = skipped.has(day);
            return (
              <div
                className="rbe-day"
                data-open={isOpen ? "true" : "false"}
                data-skipped={isSkipped ? "true" : "false"}
                role="listitem"
                aria-label={`${weekday(day, locale, "long")}, ${isOpen ? "office open" : "office closed"}${isSkipped ? ", skipped" : ""}`}
                key={day}
              >
                <span aria-hidden="true">{weekday(day, locale, "short")}</span>
                <i aria-hidden="true">{isOpen ? "open" : "closed"}</i>
              </div>
            );
          })}
        </div>

        <p className="rbe-skip rbe-motion" style={{ "--rbe-delay": "300ms" } as CSSProperties}>
          {skipText}
        </p>
      </div>
    </section>
  );
}
