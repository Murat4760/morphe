"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import "./regular-nights-grid.css";

export type RegularNight = {
  id: string;
  title: string;
  shortTitle: string;
  day: number;
  startMinutes: number;
  endMinutes: number;
  price: string;
  booking: string;
  detail: string;
  href?: string;
  actionLabel?: string;
};

type RegularNightsGridProps = {
  events: RegularNight[];
  title?: string;
  note?: string;
  selectedId?: string;
  defaultSelectedId?: string;
  onSelect?: (id: string) => void;
  todayIndex?: number;
  weekStartMinute?: number;
  weekEndMinute?: number;
  locale?: string;
  className?: string;
};

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const shortDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function useDeviceToday() {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => {
    setToday((new Date().getDay() + 6) % 7);
  }, []);
  return today;
}

function useTimeFormatter(locale: string) {
  return useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    return (minutes: number) => {
      const day = new Date(2024, 0, 1, 0, 0, 0, 0);
      day.setMinutes(minutes);
      return formatter.format(day);
    };
  }, [locale]);
}

function endFor(event: RegularNight) {
  return event.endMinutes <= event.startMinutes ? event.endMinutes + 24 * 60 : event.endMinutes;
}

export default function RegularNightsGrid({
  events,
  title = "Regular nights",
  note = "Sample weekly calendar",
  selectedId,
  defaultSelectedId,
  onSelect,
  todayIndex,
  weekStartMinute = 12 * 60,
  weekEndMinute = 23 * 60,
  locale = "en-GB",
  className = "",
}: RegularNightsGridProps) {
  const deviceToday = useDeviceToday();
  const today = todayIndex ?? deviceToday;
  const formatTime = useTimeFormatter(locale);
  const sortedEvents = useMemo(
    () =>
      [...events].sort(
        (a, b) => a.day - b.day || a.startMinutes - b.startMinutes || a.title.localeCompare(b.title),
      ),
    [events],
  );
  const firstId = sortedEvents[0]?.id ?? "";
  const [internalId, setInternalId] = useState(defaultSelectedId ?? firstId);
  const activeId = selectedId ?? internalId;
  const active = sortedEvents.find((event) => event.id === activeId) ?? sortedEvents[0];
  const span = Math.max(60, weekEndMinute - weekStartMinute);
  const hourMarks = useMemo(() => {
    const first = Math.ceil(weekStartMinute / 180) * 180;
    const marks: number[] = [];
    for (let minute = first; minute <= weekEndMinute; minute += 180) marks.push(minute);
    return marks;
  }, [weekStartMinute, weekEndMinute]);

  if (!sortedEvents.length || !active) {
    return (
      <section className={`rng ${className}`.trim()}>
        <p className="rng-empty">No regular nights are available.</p>
      </section>
    );
  }

  const choose = (id: string) => {
    if (selectedId === undefined) setInternalId(id);
    onSelect?.(id);
  };

  const eventPosition = (event: RegularNight) => {
    const rawEnd = endFor(event);
    const start = Math.max(weekStartMinute, event.startMinutes);
    const end = Math.min(weekEndMinute, rawEnd);
    const top = ((start - weekStartMinute) / span) * 100;
    const height = Math.max(8, ((end - start) / span) * 100);
    return {
      top: `${Math.max(0, top)}%`,
      height: `${Math.min(100 - Math.max(0, top), height)}%`,
    } as CSSProperties;
  };

  return (
    <section className={`rng ${className}`.trim()} aria-label={title}>
      <div className="rng-card">
        <header className="rng-header">
          <div>
            <p className="rng-kicker">Every week</p>
            <h2>{title}</h2>
          </div>
          <p className="rng-note">{note}</p>
        </header>

        <div className="rng-grid" aria-label="Weekly timetable">
          <div className="rng-day-row">
            <span className="rng-time-spacer" aria-hidden="true" />
            {shortDays.map((day, index) => (
              <span key={day} className="rng-day-label" data-today={today === index ? "true" : "false"}>
                {day}
                {today === index && <em>Today</em>}
              </span>
            ))}
          </div>
          <div className="rng-time-grid">
            <div className="rng-times" aria-hidden="true">
              {hourMarks.map((minute) => (
                <span key={minute} style={{ top: `${((minute - weekStartMinute) / span) * 100}%` }}>
                  {formatTime(minute)}
                </span>
              ))}
            </div>
            <div className="rng-columns">
              <div className="rng-hour-lines" aria-hidden="true">
                {hourMarks.map((minute) => (
                  <span key={minute} style={{ top: `${((minute - weekStartMinute) / span) * 100}%` }} />
                ))}
              </div>
              {days.map((day, dayIndex) => (
                <div className="rng-column" data-today={today === dayIndex ? "true" : "false"} key={day}>
                  {sortedEvents
                    .filter((event) => event.day === dayIndex)
                    .map((event) => (
                      <button
                        key={event.id}
                        type="button"
                        className="rng-event"
                        data-selected={event.id === active.id ? "true" : "false"}
                        aria-pressed={event.id === active.id}
                        style={eventPosition(event)}
                        onClick={() => choose(event.id)}
                      >
                        <span>{event.shortTitle}</span>
                        <small>{formatTime(event.startMinutes)}</small>
                      </button>
                    ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <ol className="rng-list">
          {sortedEvents.map((event) => (
            <li key={event.id}>
              <button
                type="button"
                data-selected={event.id === active.id ? "true" : "false"}
                aria-pressed={event.id === active.id}
                onClick={() => choose(event.id)}
              >
                <span className="rng-list-day">{shortDays[event.day]}</span>
                <span className="rng-list-title">{event.shortTitle}</span>
                <span className="rng-list-time">{formatTime(event.startMinutes)}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="rng-detail" aria-live="polite" key={active.id}>
          <div className="rng-detail-main">
            <p className="rng-detail-time">
              {days[active.day]} · {formatTime(active.startMinutes)}-{formatTime(endFor(active))}
            </p>
            <h3>{active.title}</h3>
            <p>{active.detail}</p>
          </div>
          <div className="rng-detail-side">
            <strong>{active.price}</strong>
            <span>{active.booking}</span>
            {active.href && (
              <a href={active.href} className="rng-action">
                {active.actionLabel ?? "Call to book"}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
