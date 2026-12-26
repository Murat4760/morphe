"use client";

import { useId, useMemo, useState } from "react";

import "./before-the-show-planner.css";

export type CourseLength = {
  id: string;
  label: string;
  minutes: number;
};

type BeforeTheShowPlannerProps = {
  courseLengths: CourseLength[];
  showTime?: string;
  defaultShowTime?: string;
  onShowTimeChange?: (time: string) => void;
  walkMinutes?: number | null;
  defaultWalkMinutes?: number;
  onWalkMinutesChange?: (minutes: number | null) => void;
  serviceStart?: string;
  maxWalkMinutes?: number;
  locale?: string;
  title?: string;
  className?: string;
};

function parseTime(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function roundDownToFive(minutes: number) {
  return Math.floor(minutes / 5) * 5;
}

export default function BeforeTheShowPlanner({
  courseLengths,
  showTime,
  defaultShowTime = "19:00",
  onShowTimeChange,
  walkMinutes,
  defaultWalkMinutes = 10,
  onWalkMinutesChange,
  serviceStart = "17:30",
  maxWalkMinutes = 90,
  locale,
  title = "Before the show",
  className = "",
}: BeforeTheShowPlannerProps) {
  const baseId = useId();
  const [innerShowTime, setInnerShowTime] = useState(defaultShowTime);
  const [innerWalkMinutes, setInnerWalkMinutes] = useState<number | null>(defaultWalkMinutes);
  const activeShowTime = showTime ?? innerShowTime;
  const activeWalkMinutes = walkMinutes === undefined ? innerWalkMinutes : walkMinutes;

  const timeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
      }),
    [locale],
  );
  const formatTime = (minutes: number) => {
    const normalized = ((minutes % 1440) + 1440) % 1440;
    return timeFormatter.format(new Date(Date.UTC(2024, 0, 1, 0, normalized)));
  };

  const showMinutes = parseTime(activeShowTime);
  const serviceMinutes = parseTime(serviceStart) ?? 0;
  const walkValid = activeWalkMinutes !== null && Number.isFinite(activeWalkMinutes) && activeWalkMinutes >= 0 && activeWalkMinutes <= maxWalkMinutes;
  const inputsValid = showMinutes !== null && walkValid;
  const walk = walkValid ? activeWalkMinutes : 0;
  const longestCourse = Math.max(...courseLengths.map((course) => course.minutes), 1);
  const commonSpan = longestCourse + Math.max(1, walk ?? 0);

  const plans = courseLengths.map((course) => {
    if (!inputsValid || showMinutes === null) {
      return { ...course, sitDown: null as number | null, fits: false };
    }
    const sitDown = roundDownToFive(showMinutes - (walk ?? 0) - course.minutes);
    return {
      ...course,
      sitDown,
      fits: sitDown >= serviceMinutes,
    };
  });

  const showErrorId = `${baseId}-show-error`;
  const walkErrorId = `${baseId}-walk-error`;
  const showInvalid = showMinutes === null;
  const walkInvalid = !walkValid;
  const walkEmpty = activeWalkMinutes === null || (typeof activeWalkMinutes === "number" && Number.isNaN(activeWalkMinutes));

  const writeShowTime = (value: string) => {
    if (showTime === undefined) setInnerShowTime(value);
    onShowTimeChange?.(value);
  };
  const writeWalkMinutes = (value: string) => {
    const next = value === "" ? null : Number(value);
    if (walkMinutes === undefined) setInnerWalkMinutes(next);
    onWalkMinutesChange?.(next);
  };

  return (
    <section className={`before-the-show-planner ${className}`.trim()} aria-labelledby={`${baseId}-title`}>
      <div className="before-the-show-planner__shell">
        <header className="before-the-show-planner__head">
          <div>
            <p>Pre-theatre table</p>
            <h2 id={`${baseId}-title`}>{title}</h2>
          </div>
          <span><span className="before-the-show-planner__kitchen-word">Kitchen </span>opens {formatTime(serviceMinutes)}</span>
        </header>

        <form className="before-the-show-planner__controls" onSubmit={(event) => event.preventDefault()} noValidate>
          <label className="before-the-show-planner__control" data-invalid={showInvalid}>
            <span className="before-the-show-planner__label">Show starts</span>
            <input
              type="time"
              name="show-time"
              autoComplete="off"
              step={300}
              value={activeShowTime}
              aria-invalid={showInvalid}
              aria-describedby={showInvalid ? showErrorId : undefined}
              onChange={(event) => writeShowTime(event.target.value)}
            />
            {showInvalid && (
              <span className="before-the-show-planner__error" id={showErrorId}>
                Enter a time.
              </span>
            )}
          </label>

          <label className="before-the-show-planner__control" data-invalid={walkInvalid}>
            <span className="before-the-show-planner__label">Walk there</span>
            <span className="before-the-show-planner__number-line">
              <input
                type="number"
                name="walk-minutes"
                autoComplete="off"
                inputMode="numeric"
                min={0}
                max={maxWalkMinutes}
                step={5}
                value={activeWalkMinutes ?? ""}
                aria-invalid={walkInvalid}
                aria-describedby={walkInvalid ? walkErrorId : undefined}
                onChange={(event) => writeWalkMinutes(event.target.value)}
              />
              <span aria-hidden="true">min</span>
            </span>
            {walkInvalid && (
              <span className="before-the-show-planner__error" id={walkErrorId}>
                {walkEmpty ? "Enter minutes." : `Use 0 to ${maxWalkMinutes}.`}
              </span>
            )}
          </label>
        </form>

        <ol className="before-the-show-planner__plans">
          {plans.map((plan, index) => {
            const courseWidth = Math.max(8, (plan.minutes / commonSpan) * 100);
            const walkWidth = Math.max(5, ((walk ?? 0) / commonSpan) * 100);
            const status = !inputsValid ? "Check" : plan.fits ? "Fits" : "No fit";
            return (
              <li className="before-the-show-planner__plan" data-fits={plan.fits} key={plan.id}>
                <div className="before-the-show-planner__meta">
                  <span>{plan.label}</span>
                  <div>
                    <strong>{plan.sitDown === null ? "--:--" : formatTime(plan.sitDown)}</strong>
                    <em>{status}</em>
                  </div>
                </div>
                <div className="before-the-show-planner__rail" aria-hidden="true">
                  <span
                    className="before-the-show-planner__course-block"
                    style={{ width: `${courseWidth}%`, transitionDelay: `${index * 35}ms` }}
                  >
                    {plan.minutes}m
                  </span>
                  <span className="before-the-show-planner__walk-block" style={{ width: `${walkWidth}%` }}>
                    {walk}m
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="before-the-show-planner__note">
          Times round down to five minutes. Dark is dinner; outline is the walk.
        </p>
      </div>
    </section>
  );
}
