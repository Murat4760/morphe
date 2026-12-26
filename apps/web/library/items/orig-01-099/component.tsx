"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import "./order-cutoff-line.css";

export type OrderCutoffLineProps = {
  cutoffMinutes?: number;
  closedWeekdays?: number[];
  now?: Date | number | string;
  locale?: string;
  className?: string;
};

type CutoffStatus = {
  remainingLabel: string;
  dayName: string;
  cutoffLabel: string;
  closedLabel: string;
  beforeCutoff: boolean;
};

const minute = 60_000;
const minutesInDay = 1_440;

function parseNow(value: Date | number | string | undefined) {
  if (value === undefined) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function addDays(date: Date, count: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + count);
  return next;
}

function cutoffOn(date: Date, minutes: number) {
  const next = new Date(date);
  next.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return next;
}

function remainingText(ms: number) {
  const total = Math.max(1, Math.ceil(ms / minute));
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (!hours) return `${minutes}\u00A0min`;
  if (!minutes) return `${hours}\u00A0h`;
  return `${hours}\u00A0h ${minutes}\u00A0min`;
}

function useDeviceMinuteClock(fixedTime: number | null) {
  const [now, setNow] = useState<Date | null>(() => (fixedTime === null ? null : new Date(fixedTime)));

  useEffect(() => {
    if (fixedTime !== null) {
      setNow(new Date(fixedTime));
      return undefined;
    }
    const update = () => setNow(new Date());
    update();
    let interval = 0;
    const delay = minute - (Date.now() % minute) + 30;
    const timeout = window.setTimeout(() => {
      update();
      interval = window.setInterval(update, minute);
    }, delay);
    return () => {
      window.clearTimeout(timeout);
      if (interval) window.clearInterval(interval);
    };
  }, [fixedTime]);

  return now;
}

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

function RollingText({ text, reduced, className = "" }: { text: string; reduced: boolean; className?: string }) {
  const [roll, setRoll] = useState({ current: text, outgoing: null as string | null, version: 0 });

  if (roll.current !== text) {
    setRoll({
      current: text,
      outgoing: reduced ? null : roll.current,
      version: roll.version + 1,
    });
  }

  const rolling = roll.outgoing !== null && !reduced;
  return (
    <span className={`ocl-roll-window ${className}`.trim()}>
      <span
        className="ocl-roll-track"
        key={roll.version}
        data-rolling={rolling ? "true" : "false"}
        onAnimationEnd={() => {
          setRoll((current) => (current.outgoing === null ? current : { ...current, outgoing: null }));
        }}
      >
        {rolling && <span className="ocl-roll-line">{roll.outgoing}</span>}
        <span className="ocl-roll-line">{roll.current}</span>
      </span>
    </span>
  );
}

function statusFor(
  now: Date,
  cutoffMinutes: number,
  closedWeekdays: number[],
  locale: string,
): CutoffStatus {
  const normalizedCutoff = ((cutoffMinutes % minutesInDay) + minutesInDay) % minutesInDay;
  const closed = new Set(closedWeekdays.map((weekday) => ((weekday % 7) + 7) % 7));
  const todayCutoff = cutoffOn(now, normalizedCutoff);
  const beforeCutoff = now.getTime() < todayCutoff.getTime();
  const nextCutoff = beforeCutoff ? todayCutoff : addDays(todayCutoff, 1);
  let collectionDay = addDays(now, beforeCutoff ? 1 : 2);
  while (closed.size < 7 && closed.has(collectionDay.getDay())) collectionDay = addDays(collectionDay, 1);

  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const closedLabel = closed.size
    ? [...closed]
        .sort((a, b) => a - b)
        .map((weekdayIndex) => weekday.format(new Date(2024, 0, 7 + weekdayIndex)))
        .join(" and ")
    : "No closed days";

  return {
    remainingLabel: remainingText(nextCutoff.getTime() - now.getTime()),
    dayName: weekday.format(collectionDay),
    cutoffLabel: time.format(todayCutoff),
    closedLabel,
    beforeCutoff,
  };
}

export default function OrderCutoffLine({
  cutoffMinutes = 18 * 60,
  closedWeekdays = [0],
  now,
  locale = "en-GB",
  className = "",
}: OrderCutoffLineProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePreviewReducedMotion(rootRef);
  const reduced = reducedMotion !== false;
  const fixedNow = parseNow(now);
  const fixedTime = fixedNow?.getTime() ?? null;
  const clock = useDeviceMinuteClock(fixedTime);
  const status = clock ? statusFor(clock, cutoffMinutes, closedWeekdays, locale) : null;
  const statusDay = status?.dayName ?? "";
  const [announcement, setAnnouncement] = useState("");
  const announcedDayRef = useRef<string | null>(null);

  useEffect(() => {
    if (!statusDay) return;
    const previous = announcedDayRef.current;
    if (previous && previous !== statusDay) {
      setAnnouncement(`Collection day is now ${statusDay}.`);
    }
    announcedDayRef.current = statusDay;
  }, [statusDay]);

  return (
    <section ref={rootRef} className={`ocl ${className}`.trim()} aria-label="Order cut-off time">
      <div className="ocl-card">
        <div className="ocl-topline">
          <span className="ocl-kicker">Collection orders</span>
          <span className="ocl-state">{status?.beforeCutoff === false ? "Next window" : "Booking now"}</span>
        </div>
        {status ? (
          <p className="ocl-line">
            <span>Order within</span>{" "}
            <strong className="ocl-value ocl-time">
              <RollingText text={status.remainingLabel} reduced={reduced} />
            </strong>{" "}
            <span>for</span>{" "}
            <strong className="ocl-value ocl-day">
              <RollingText text={`${status.dayName} collection`} reduced={reduced} />
            </strong>
          </p>
        ) : (
          <p className="ocl-line ocl-line-pending">Checking today’s collection window…</p>
        )}
        <div className="ocl-meta">
          <span>Cut-off {status?.cutoffLabel ?? "--:--"}</span>
          <span>{status?.closedLabel === "No closed days" ? "Open every day" : `${status?.closedLabel ?? "Closed day"} closed`}</span>
        </div>
        <p className="ocl-live" aria-live="polite">{announcement}</p>
      </div>
    </section>
  );
}
