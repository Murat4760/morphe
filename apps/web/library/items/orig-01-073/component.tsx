"use client";

import { useEffect, useId, useMemo, useState } from "react";

import "./grouped-service-hours.css";

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type OpeningSpan = {
  open: string;
  close: string;
};

export type ServiceDay = {
  day: Weekday;
  spans: OpeningSpan[];
};

export type ServiceHours = {
  id: string;
  label: string;
  days: ServiceDay[];
};

export type GroupedHoursLine = {
  key: string;
  days: Weekday[];
  label: string;
  spans: OpeningSpan[];
  closed: boolean;
};

type GroupedServiceHoursProps = {
  services: ServiceHours[];
  today?: Date;
  timeZone?: string;
  title?: string;
  note?: string;
  className?: string;
};

const dayOrder: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const dayNames: Record<Weekday, string> = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
};

function validClock(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour <= 24 && minute <= 59 && (hour < 24 || minute === 0);
}

function cleanSpan(span: OpeningSpan) {
  const open = span.open.trim();
  const close = span.close.trim();
  return validClock(open) && validClock(close) ? { open, close } : null;
}

function sameSpans(first: OpeningSpan[], second: OpeningSpan[]) {
  return first.length === second.length && first.every((span, index) => span.open === second[index]?.open && span.close === second[index]?.close);
}

function lineLabel(days: Weekday[]) {
  const first = days[0];
  const last = days[days.length - 1];
  return days.length === 1 ? dayNames[first] : `${dayNames[first]} to ${dayNames[last]}`;
}

export function groupServiceDays(days: ServiceDay[]): GroupedHoursLine[] {
  const byDay = new Map<Weekday, OpeningSpan[]>();
  for (const entry of days) {
    if (!dayOrder.includes(entry.day)) continue;
    byDay.set(
      entry.day,
      entry.spans.map(cleanSpan).filter((span): span is OpeningSpan => span !== null),
    );
  }

  const complete = dayOrder.map((day) => ({ day, spans: byDay.get(day) ?? [] }));
  const lines: GroupedHoursLine[] = [];
  for (const entry of complete) {
    const previous = lines[lines.length - 1];
    if (previous && sameSpans(previous.spans, entry.spans)) {
      previous.days.push(entry.day);
      previous.label = lineLabel(previous.days);
      previous.key = `${previous.days[0]}-${entry.day}-${previous.spans.map((span) => `${span.open}-${span.close}`).join("|") || "closed"}`;
    } else {
      const grouped = [entry.day];
      lines.push({
        key: `${entry.day}-${entry.spans.map((span) => `${span.open}-${span.close}`).join("|") || "closed"}`,
        days: grouped,
        label: lineLabel(grouped),
        spans: entry.spans,
        closed: entry.spans.length === 0,
      });
    }
  }
  return lines;
}

function weekdayFor(date: Date, timeZone?: string): Weekday {
  const fallbackDays: Weekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  try {
    const formatted = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      ...(timeZone ? { timeZone } : {}),
    })
      .format(date)
      .slice(0, 3)
      .toLowerCase();
    if (dayOrder.includes(formatted as Weekday)) return formatted as Weekday;
  } catch {
    return fallbackDays[date.getDay()];
  }
  return fallbackDays[date.getDay()];
}

export default function GroupedServiceHours({
  services,
  today,
  timeZone,
  title = "Service hours",
  note = "Sample week",
  className = "",
}: GroupedServiceHoursProps) {
  const instanceId = useId().replace(/:/g, "");
  const [todayName, setTodayName] = useState<Weekday | null>(() => (today ? weekdayFor(today, timeZone) : null));

  useEffect(() => {
    setTodayName(weekdayFor(today ?? new Date(), timeZone));
  }, [today, timeZone]);

  const groupedServices = useMemo(
    () => services.map((service) => ({ ...service, lines: groupServiceDays(service.days) })),
    [services],
  );

  if (!groupedServices.length) {
    return (
      <section className={`gsh ${className}`.trim()} aria-label={title}>
        <div className="gsh-card gsh-empty">No service hours are available.</div>
      </section>
    );
  }

  return (
    <section className={`gsh ${className}`.trim()} aria-label={title}>
      <div className="gsh-card">
        <div className="gsh-head">
          <h2>{title}</h2>
          <p>{note}</p>
        </div>

        <div className="gsh-services">
          {groupedServices.map((service) => {
            const headingId = `gsh-${instanceId}-${service.id}`;
            return (
              <section className="gsh-service" aria-labelledby={headingId} key={service.id}>
                <h3 id={headingId}>{service.label}</h3>
                <ul>
                  {service.lines.map((line) => {
                    const isToday = todayName !== null && line.days.includes(todayName);
                    return (
                      <li data-today={isToday} key={line.key}>
                        <span className="gsh-days">
                          {line.label}
                          {isToday && <span className="gsh-sr-only">Today</span>}
                        </span>
                        <span className="gsh-times">
                          {line.closed
                            ? "Closed"
                            : line.spans.map((span, index) => (
                                <span className="gsh-span" key={`${span.open}-${span.close}`}>
                                  <time dateTime={span.open}>{span.open}</time>
                                  {" to "}
                                  <time dateTime={span.close}>{span.close}</time>
                                  {index < line.spans.length - 1 ? ", " : ""}
                                </span>
                              ))}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
