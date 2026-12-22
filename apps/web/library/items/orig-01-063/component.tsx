"use client";

import { useEffect, useMemo, useState } from "react";
import "./bake-times-rail.css";

export type BakeBatch = {
  time: string;
  label: string;
};

type BakeTimesRailProps = {
  batches: BakeBatch[];
  now?: Date;
  title?: string;
  note?: string;
  locale?: string;
  className?: string;
};

function parseTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function useMinuteClock(provided?: Date) {
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    if (provided) return undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      const current = new Date();
      const delay = (60 - current.getSeconds()) * 1000 - current.getMilliseconds() + 40;
      timer = setTimeout(() => {
        setClock(new Date());
        schedule();
      }, Math.max(100, delay));
    };

    schedule();
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [provided]);

  return provided ?? clock;
}

function formatMinutes(minutes: number, locale: string) {
  const date = new Date(2024, 0, 1, 0, 0);
  date.setMinutes(minutes);
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
}

export default function BakeTimesRail({
  batches,
  now,
  title = "Bake times",
  note = "Kitchen open 07:00–22:00",
  locale = "en-GB",
  className = "",
}: BakeTimesRailProps) {
  const clock = useMinuteClock(now);
  const timedBatches = useMemo(
    () =>
      batches
        .map((batch) => ({ ...batch, minutes: parseTime(batch.time) }))
        .filter((batch): batch is BakeBatch & { minutes: number } => batch.minutes !== null)
        .sort((a, b) => a.minutes - b.minutes),
    [batches],
  );

  if (!timedBatches.length) {
    return (
      <section className={`btr ${className}`.trim()} aria-label={title}>
        <div className="btr-card btr-empty">No batch times are listed.</div>
      </section>
    );
  }

  const currentMinutes = clock.getHours() * 60 + clock.getMinutes();
  const first = timedBatches[0].minutes;
  const last = timedBatches[timedBatches.length - 1].minutes;
  const padding = Math.max(35, Math.round((last - first) * 0.1));
  const rangeStart = Math.max(0, first - padding);
  const rangeEnd = Math.min(1439, Math.max(last + padding, rangeStart + 60));
  const span = rangeEnd - rangeStart;
  const progress = clamp((currentMinutes - rangeStart) / span, 0, 1);
  const positionFor = (minutes: number) => `${clamp(((minutes - rangeStart) / span) * 100, 0, 100)}%`;
  const next = timedBatches.find((batch) => batch.minutes >= currentMinutes) ?? timedBatches[0];
  const minutesUntil = next.minutes >= currentMinutes ? next.minutes - currentMinutes : 1440 - currentMinutes + next.minutes;
  const nowText = formatMinutes(currentMinutes, locale);

  return (
    <section className={`btr ${className}`.trim()} aria-label={title}>
      <div className="btr-card">
        <header className="btr-head">
          <div className="btr-heading">
            <p>Today’s batches</p>
            <h2>{title}</h2>
          </div>
          <span className="btr-clock">Now {nowText}</span>
        </header>

        <p className="btr-next" role="status" aria-label={`Next batch in ${formatDuration(minutesUntil)}: ${next.label}`}>
          <span>Next batch in</span>
          <strong>{formatDuration(minutesUntil)}</strong>
          <span>· {next.label}</span>
        </p>

        <div className="btr-rail">
          <div className="btr-rail-inner">
            <div className="btr-line" aria-hidden="true" />
            <ol className="btr-batches">
              {timedBatches.map((batch) => (
                <li className="btr-batch" key={`${batch.time}-${batch.label}`} style={{ left: positionFor(batch.minutes) }}>
                  <span className="btr-batch-time">{formatMinutes(batch.minutes, locale)}</span>
                  <span className="btr-batch-point" aria-hidden="true" />
                  <span className="btr-batch-name">{batch.label}</span>
                </li>
              ))}
            </ol>
            <div className="btr-now" style={{ transform: `translateX(${progress * 100}%)` }} aria-hidden="true">
              <span className="btr-now-line" />
              <span className="btr-now-dot" />
            </div>
          </div>
        </div>

        <p className="btr-note">{note}</p>
      </div>
    </section>
  );
}
