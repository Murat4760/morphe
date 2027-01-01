"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import "./repeat-booking-dates.css";

export type RepeatRule = {
  intervalWeeks: number;
  weekday: number;
  untilMonth: number;
};

type RepeatBookingDatesProps = {
  startDate: Date;
  initialRule?: Partial<RepeatRule>;
  locale?: string;
  skippedKeys?: string[];
  defaultSkippedKeys?: string[];
  onToggleDate?: (key: string, skippedKeys: string[]) => void;
  reducedMotion?: boolean;
  className?: string;
};

const defaultRule: RepeatRule = {
  intervalWeeks: 2,
  weekday: 4,
  untilMonth: 5,
};

const intervalLabels: Record<number, string> = {
  1: "week",
  2: "2nd week",
  3: "3rd week",
};

const intervalWords: Record<number, string> = {
  1: "Every",
  2: "Every second",
  3: "Every third",
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function repeatDateKey(date: Date) {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function untilEnd(startDate: Date, untilMonth: number) {
  const start = startOfDay(startDate);
  let end = new Date(start.getFullYear(), untilMonth + 1, 0);
  if (end < start) end = new Date(start.getFullYear() + 1, untilMonth + 1, 0);
  return end;
}

export function buildRepeatDates(startDate: Date, rule: RepeatRule, count = 6) {
  const start = startOfDay(startDate);
  const first = addDays(start, (rule.weekday - start.getDay() + 7) % 7);
  const end = untilEnd(start, rule.untilMonth);
  const dates: Date[] = [];
  for (let date = first; date <= end && dates.length < count; date = addDays(date, rule.intervalWeeks * 7)) {
    dates.push(date);
  }
  return dates;
}

function useSystemReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

export default function RepeatBookingDates({
  startDate,
  initialRule,
  locale = "en-GB",
  skippedKeys,
  defaultSkippedKeys = [],
  onToggleDate,
  reducedMotion,
  className = "",
}: RepeatBookingDatesProps) {
  const systemReduced = useSystemReducedMotion();
  const reduced = reducedMotion ?? systemReduced;
  const [rule, setRule] = useState<RepeatRule>({ ...defaultRule, ...initialRule });
  const [innerSkipped, setInnerSkipped] = useState<string[]>(defaultSkippedKeys);
  const controlled = skippedKeys !== undefined;
  const skipped = controlled ? skippedKeys : innerSkipped;

  const monthFormatter = useMemo(() => new Intl.DateTimeFormat(locale, { month: "long" }), [locale]);
  const weekdayFormatter = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "long" }), [locale]);
  const shortFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }),
    [locale],
  );
  const fullFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }),
    [locale],
  );

  const dates = useMemo(() => buildRepeatDates(startDate, rule), [startDate, rule]);
  const untilMonthName = monthFormatter.format(new Date(2026, rule.untilMonth, 1));
  const ruleSentence = `${intervalWords[rule.intervalWeeks] ?? "Every"} ${weekdayFormatter.format(
    new Date(2024, 0, rule.weekday === 0 ? 7 : rule.weekday),
  )} until ${untilMonthName}`;

  const updateRule = (part: Partial<RepeatRule>) => {
    setRule((current) => ({ ...current, ...part }));
  };

  const toggleDate = (key: string) => {
    const next = skipped.includes(key) ? skipped.filter((item) => item !== key) : [...skipped, key];
    if (!controlled) setInnerSkipped(next);
    onToggleDate?.(key, next);
  };

  const weekdayOptions = [1, 2, 3, 4, 5, 6, 0].map((day) => ({
    value: day,
    label: weekdayFormatter.format(new Date(2024, 0, day === 0 ? 7 : day)),
  }));
  const monthOptions = Array.from({ length: 12 }, (_, month) => ({
    value: month,
    label: monthFormatter.format(new Date(2026, month, 1)),
  }));

  return (
    <section className={`rbd ${className}`.trim()} data-motion={reduced ? "reduced" : "full"} aria-label="Repeat booking dates">
      <div className="rbd-card">
        <div className="rbd-rule" role="group" aria-label="Repeat rule">
          <label className="rbd-field rbd-field-rhythm">
            <span>Every</span>
            <select
              aria-label="Repeat interval"
              autoComplete="off"
              name="repeat-interval"
              value={rule.intervalWeeks}
              onChange={(event) => updateRule({ intervalWeeks: Number(event.target.value) })}
            >
              {[1, 2, 3].map((value) => (
                <option key={value} value={value}>{intervalLabels[value]}</option>
              ))}
            </select>
          </label>
          <label className="rbd-field rbd-field-day">
            <span>on</span>
            <select
              aria-label="Repeat weekday"
              autoComplete="off"
              name="repeat-weekday"
              value={rule.weekday}
              onChange={(event) => updateRule({ weekday: Number(event.target.value) })}
            >
              {weekdayOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="rbd-field rbd-field-month">
            <span>until</span>
            <select
              aria-label="Repeat until month"
              autoComplete="off"
              name="repeat-until"
              value={rule.untilMonth}
              onChange={(event) => updateRule({ untilMonth: Number(event.target.value) })}
            >
              {monthOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>
        <p className="rbd-live" role="status">{ruleSentence}. Dates can be skipped and put back.</p>
        <div className="rbd-dates" aria-label="Next booking dates">
          {dates.map((date, index) => {
            const key = repeatDateKey(date);
            const isSkipped = skipped.includes(key);
            return (
              <button
                aria-label={`${isSkipped ? "Put back" : "Skip"} ${fullFormatter.format(date)}`}
                aria-pressed={isSkipped}
                className="rbd-chip"
                data-skipped={isSkipped}
                key={key}
                onClick={() => toggleDate(key)}
                style={{ "--i": index } as CSSProperties}
                type="button"
              >
                <span className="rbd-chip-date">{shortFormatter.format(date)}</span>
                <span className="rbd-chip-mark" aria-hidden="true">{isSkipped ? "back" : ""}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
