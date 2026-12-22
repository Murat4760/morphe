"use client";

import { useEffect, useId, useMemo, useState, type CSSProperties } from "react";

import "./quiet-hours-chart.css";

export type QuietHour = {
  time: string;
  level: number;
  bookable?: boolean;
};

export type QuietHoursDay = {
  id: string;
  label: string;
  hours: QuietHour[];
};

type QuietHoursChartProps = {
  days: QuietHoursDay[];
  defaultDayId?: string;
  defaultSelectedTime?: string;
  title?: string;
  className?: string;
  onSelectTime?: (time: string, day: QuietHoursDay) => void;
  onUseTime?: (time: string, day: QuietHoursDay) => void;
};

const clampLevel = (value: number) => Math.min(100, Math.max(0, value));

function toneFor(level: number) {
  if (level <= 38) return "quiet";
  if (level <= 68) return "steady";
  return "busy";
}

export default function QuietHoursChart({
  days,
  defaultDayId,
  defaultSelectedTime,
  title = "Quiet hours",
  className = "",
  onSelectTime,
  onUseTime,
}: QuietHoursChartProps) {
  const id = useId();
  const firstDay = days.find((day) => day.id === defaultDayId) ?? days[0];
  const [dayId, setDayId] = useState(() => firstDay?.id ?? "");
  const [selectedTime, setSelectedTime] = useState<string | null>(() => defaultSelectedTime ?? null);
  const [usedTime, setUsedTime] = useState<string | null>(null);
  const [grown, setGrown] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setGrown(true), 60);
    return () => window.clearTimeout(timer);
  }, []);

  const day = useMemo(() => days.find((entry) => entry.id === dayId) ?? firstDay, [days, dayId, firstDay]);
  const hours = useMemo(
    () =>
      (day?.hours ?? []).filter(
        (hour) => hour.time.trim() && Number.isFinite(hour.level) && (hour.bookable ?? true),
      ),
    [day],
  );
  const selected = hours.find((hour) => hour.time === selectedTime) ?? null;
  const selectedTone = selected ? toneFor(clampLevel(selected.level)) : null;

  if (!day || !hours.length) return null;

  const chooseHour = (hour: QuietHour) => {
    setSelectedTime(hour.time);
    setUsedTime(null);
    onSelectTime?.(hour.time, day);
  };

  const useSelectedTime = () => {
    if (!selected) return;
    setUsedTime(selected.time);
    onUseTime?.(selected.time, day);
  };

  const offer = !selected
    ? "Choose a quiet hour for a calmer table."
    : selectedTone === "quiet"
      ? usedTime === selected.time
        ? `${selected.time} added to the sample booking.`
        : `Usually quiet at ${selected.time}.`
      : `Usually ${selectedTone} at ${selected.time}; pick a lower bar.`;

  return (
    <section className={`quiet-hours-chart ${className}`.trim()} aria-label={title} data-grown={grown || undefined}>
      <div className="quiet-hours-chart__topline">
        <label className="quiet-hours-chart__label" htmlFor={`${id}-day`}>
          Day
        </label>
        <select
          id={`${id}-day`}
          className="quiet-hours-chart__select"
          value={day.id}
          onChange={(event) => {
            setDayId(event.target.value);
            setUsedTime(null);
          }}
        >
          {days.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.label}
            </option>
          ))}
        </select>
        <span className="quiet-hours-chart__sample">Sample</span>
      </div>

      <div
        className="quiet-hours-chart__bars"
        role="group"
        aria-label={`Usual busyness on ${day.label}`}
        style={{ "--quiet-count": String(hours.length) } as CSSProperties}
      >
        {hours.map((hour, index) => {
          const level = clampLevel(hour.level);
          const tone = toneFor(level);
          const chosen = selectedTime === hour.time;
          const style = {
            "--quiet-level": String(level / 100),
            "--quiet-delay": `${index * 55}ms`,
          } as CSSProperties;
          return (
            <button
              key={hour.time}
              type="button"
              className="quiet-hours-chart__bar"
              data-tone={tone}
              data-selected={chosen || undefined}
              style={style}
              aria-pressed={chosen}
              aria-label={`Usually ${tone}, ${level} out of 100, at ${hour.time} on ${day.label}`}
              onClick={() => chooseHour(hour)}
            >
              <span className="quiet-hours-chart__value">{level}</span>
              <span className="quiet-hours-chart__track" aria-hidden="true">
                <span className="quiet-hours-chart__fill" />
              </span>
              <span className="quiet-hours-chart__time">{hour.time}</span>
            </button>
          );
        })}
      </div>

      <div className="quiet-hours-chart__offer" role="status" aria-live="polite">
        <p>{offer}</p>
        {selected && selectedTone === "quiet" && usedTime !== selected.time && (
          <button type="button" className="quiet-hours-chart__use" onClick={useSelectedTime}>
            Use {selected.time}
          </button>
        )}
      </div>
    </section>
  );
}
