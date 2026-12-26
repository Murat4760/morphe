"use client";

import { useEffect, useMemo, useState } from "react";

import "./last-orders-line.css";

type LastOrdersLineProps = {
  kitchenClose?: string;
  barClose?: string;
  nextOpen?: string;
  time?: Date;
  timeZone?: string;
  title?: string;
  className?: string;
};

export type LastOrdersStatus =
  | { kind: "food"; minutesLeft: number }
  | { kind: "drinks"; barClose: number }
  | { kind: "closed"; nextOpen: number; opens: "today" | "tomorrow" };

const MINUTES_PER_DAY = 24 * 60;

function parseClock(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 24 || minute > 59 || (hour === 24 && minute !== 0)) return null;
  return hour * 60 + minute;
}

function formatClock(minutes: number) {
  const wrapped = ((Math.round(minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return `${String(Math.floor(wrapped / 60)).padStart(2, "0")}:${String(wrapped % 60).padStart(2, "0")}`;
}

function clockParts(date: Date, timeZone?: string) {
  const fallback = () => ({
    day: Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000),
    minute: date.getHours() * 60 + date.getMinutes(),
  });

  try {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      ...(timeZone ? { timeZone } : {}),
    });
    const parts = formatter.formatToParts(date);
    const read = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
    const year = read("year");
    const month = read("month");
    const day = read("day");
    const hour = read("hour") % 24;
    const minute = read("minute");
    if (!year || !month || !day || !Number.isFinite(hour) || !Number.isFinite(minute)) return fallback();
    return {
      day: Math.floor(Date.UTC(year, month - 1, day) / 86_400_000),
      minute: hour * 60 + minute,
    };
  } catch {
    return fallback();
  }
}

export function getLastOrdersStatus(
  date: Date,
  kitchenCloseValue: string,
  barCloseValue: string,
  nextOpenValue: string,
  timeZone?: string,
): LastOrdersStatus | null {
  const kitchenClock = parseClock(kitchenCloseValue);
  const barClock = parseClock(barCloseValue);
  const nextOpenClock = parseClock(nextOpenValue);
  if (kitchenClock === null || barClock === null || nextOpenClock === null) return null;

  const nowParts = clockParts(date, timeZone);
  const now = nowParts.day * MINUTES_PER_DAY + nowParts.minute;

  const endsForServiceDay = (serviceDay: number) => {
    const serviceStart = serviceDay * MINUTES_PER_DAY + nextOpenClock;
    const endFor = (closeClock: number) => {
      const sameDayEnd = serviceDay * MINUTES_PER_DAY + closeClock;
      return sameDayEnd <= serviceStart ? sameDayEnd + MINUTES_PER_DAY : sameDayEnd;
    };
    return { kitchenEnd: endFor(kitchenClock), barEnd: endFor(barClock) };
  };

  const statusForServiceDay = (serviceDay: number): LastOrdersStatus | null => {
    const { kitchenEnd, barEnd } = endsForServiceDay(serviceDay);
    if (now < kitchenEnd) {
      return { kind: "food", minutesLeft: Math.max(1, Math.ceil(kitchenEnd - now)) };
    }
    if (now < barEnd) {
      return { kind: "drinks", barClose: barEnd };
    }
    return null;
  };

  const closed: LastOrdersStatus = {
    kind: "closed",
    nextOpen: nextOpenClock,
    opens: nowParts.minute < nextOpenClock ? "today" : "tomorrow",
  };
  if (nowParts.minute < nextOpenClock) {
    return statusForServiceDay(nowParts.day - 1) ?? closed;
  }

  return statusForServiceDay(nowParts.day) ?? closed;
}

export default function LastOrdersLine({
  kitchenClose = "23:30",
  barClose = "00:00",
  nextOpen = "12:00",
  time,
  timeZone,
  title = "Last orders",
  className = "",
}: LastOrdersLineProps) {
  const [clock, setClock] = useState<Date | null>(time ?? null);

  useEffect(() => {
    if (time) {
      setClock(time);
      return undefined;
    }
    setClock(new Date());
    const timer = window.setInterval(() => setClock(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, [time]);

  const status = useMemo(
    () => (clock ? getLastOrdersStatus(clock, kitchenClose, barClose, nextOpen, timeZone) : null),
    [clock, kitchenClose, barClose, nextOpen, timeZone],
  );

  const stateKey = status?.kind ?? "reading";

  return (
    <section className={`lol ${className}`.trim()} aria-label={title}>
      <div className="lol-card">
        <div className="lol-head">
          <h2>{title}</h2>
          <p>Separate kitchen and bar clocks</p>
        </div>

        <span className="lol-sr-only" role="status">
          {status?.kind === "food" && "Kitchen open for food orders"}
          {status?.kind === "drinks" && `Kitchen closed, drinks until ${formatClock(status.barClose)}`}
          {status?.kind === "closed" && `Closed, opens ${formatClock(status.nextOpen)} ${status.opens}`}
        </span>

        <p className="lol-line">
          <span className="lol-state" key={stateKey}>
            {!status && "Reading the clock"}
            {status?.kind === "food" && (
              <>
                Last food orders in <strong>{status.minutesLeft} min</strong>
              </>
            )}
            {status?.kind === "drinks" && (
              <>
                Kitchen closed, drinks until <time dateTime={formatClock(status.barClose)}>{formatClock(status.barClose)}</time>
              </>
            )}
            {status?.kind === "closed" && (
              <>
                Closed, opens <time dateTime={formatClock(status.nextOpen)}>{formatClock(status.nextOpen)}</time> {status.opens}
              </>
            )}
          </span>
        </p>

        <div className="lol-meta" aria-label="Closing times">
          <span>
            Kitchen <time dateTime={kitchenClose}>{kitchenClose}</time>
          </span>
          <span>
            Bar <time dateTime={barClose}>{barClose}</time>
          </span>
        </div>
      </div>
    </section>
  );
}
