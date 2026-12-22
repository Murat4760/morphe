"use client";

import { useEffect, useId, useMemo, useState } from "react";

import "./time-aware-menu-sections.css";

export type TimeAwareMenuItem = {
  name: string;
  detail: string;
  price: string;
};

export type TimeAwareMenuSection = {
  id: string;
  title: string;
  start: string;
  end: string;
  items: TimeAwareMenuItem[];
};

type TimeAwareMenuSectionsProps = {
  sections: TimeAwareMenuSection[];
  time?: Date;
  timeZone?: string;
  title?: string;
  className?: string;
};

type SectionMinutes = TimeAwareMenuSection & {
  startMinutes: number;
  endMinutes: number;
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
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function zonedMinute(date: Date, timeZone: string) {
  const read = (formatter: Intl.DateTimeFormat) => {
    const parts = formatter.formatToParts(date);
    const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0) % 24;
    const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
    return hour * 60 + minute;
  };
  const options: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone };
  try {
    return read(new Intl.DateTimeFormat("en-GB", options));
  } catch {
    return read(new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }));
  }
}

function servingNow(section: SectionMinutes, minute: number) {
  if (section.endMinutes > section.startMinutes) return minute >= section.startMinutes && minute < section.endMinutes;
  return minute >= section.startMinutes || minute < section.endMinutes;
}

export default function TimeAwareMenuSections({
  sections,
  time,
  timeZone = "UTC",
  title = "Menu",
  className = "",
}: TimeAwareMenuSectionsProps) {
  const instanceId = useId().replace(/:/g, "");
  const [clock, setClock] = useState<Date | null>(time ?? null);
  const [entered, setEntered] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (time) return undefined;
    setClock(new Date());
    const timer = window.setInterval(() => setClock(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, [time]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const validSections = useMemo<SectionMinutes[]>(
    () =>
      sections
        .map((section) => {
          const startMinutes = parseClock(section.start);
          const endMinutes = parseClock(section.end);
          if (!section.id || startMinutes === null || endMinutes === null) return null;
          return { ...section, startMinutes, endMinutes };
        })
        .filter((section): section is SectionMinutes => section !== null),
    [sections],
  );

  const effectiveTime = time ?? clock;
  const minute = effectiveTime ? zonedMinute(effectiveTime, timeZone) : null;

  const toggle = (id: string, expanded: boolean) => {
    setOverrides((current) => ({ ...current, [id]: !expanded }));
  };

  return (
    <section className={`time-menu-sections ${className}`.trim()} aria-label={title} data-entered={entered}>
      <div className="time-menu-sections__top">
        <p className="time-menu-sections__eyebrow">{title}</p>
        <p className="time-menu-sections__time">{minute === null ? "Reading the clock" : `Now ${clockText(minute)}`}</p>
      </div>

      <div className="time-menu-sections__list">
        {validSections.map((section) => {
          const openNow = minute !== null && servingNow(section, minute);
          const expanded = overrides[section.id] ?? openNow;
          const visible = entered && expanded;
          const note = minute === null ? "Hours are being read" : openNow ? `Served until ${clockText(section.endMinutes)}` : `Served from ${clockText(section.startMinutes)}`;
          const action = expanded ? "Hide" : openNow ? "Show" : "Show anyway";
          return (
            <article className="time-menu-sections__section" data-open-now={openNow} data-expanded={visible} key={section.id}>
              <button
                type="button"
                className="time-menu-sections__head"
                aria-expanded={expanded}
                aria-controls={`time-menu-${instanceId}-${section.id}`}
                onClick={() => toggle(section.id, expanded)}
              >
                <span className="time-menu-sections__title">{section.title}</span>
                <span className="time-menu-sections__hours">
                  {clockText(section.startMinutes)}–{clockText(section.endMinutes)}
                </span>
                <span className="time-menu-sections__note">{note}</span>
                <span className="time-menu-sections__action">{action}</span>
              </button>
              <div className="time-menu-sections__body" id={`time-menu-${instanceId}-${section.id}`} aria-hidden={!visible}>
                <div className="time-menu-sections__body-inner">
                  <ul className="time-menu-sections__items">
                    {section.items.map((item) => (
                      <li className="time-menu-sections__item" key={item.name}>
                        <span className="time-menu-sections__item-copy">
                          <span className="time-menu-sections__item-name">{item.name}</span>
                          <span className="time-menu-sections__item-detail">{item.detail}</span>
                        </span>
                        <span className="time-menu-sections__item-price">{item.price}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
