"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import "./parking-cost-compare.css";

export type ParkingRate =
  | {
      kind: "hourly";
      firstHour: number;
      additionalHour: number;
      cap?: number;
    }
  | {
      kind: "flat";
      price: number;
    };

export type ParkingChoice = {
  id: string;
  name: string;
  walkMinutes: number;
  closeTime: string;
  rate: ParkingRate;
};

export type ParkingCostCompareProps = {
  choices: ParkingChoice[];
  initialArrival?: string;
  initialStayMinutes?: number;
  autoDemoStayMinutes?: number;
  stayOptions?: number[];
  currency?: string;
  locale?: string;
  autoDemo?: boolean;
  className?: string;
};

const defaultStayOptions = [60, 90, 120, 150, 180];

function minutesOf(time: string | undefined, fallback: number) {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(time ?? "");
  if (!match) return fallback;
  return Number(match[1]) * 60 + Number(match[2]);
}

function clockTime(totalMinutes: number, locale: string) {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const date = new Date(Date.UTC(2024, 0, 1, Math.floor(wrapped / 60), wrapped % 60));
  return new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(date);
}

function costFor(rate: ParkingRate, stayMinutes: number) {
  if (rate.kind === "flat") return rate.price;
  const hours = Math.max(1, Math.ceil(stayMinutes / 60));
  const cost = rate.firstHour + Math.max(0, hours - 1) * rate.additionalHour;
  return rate.cap === undefined ? cost : Math.min(cost, rate.cap);
}

// Evenings run past midnight, so the parking day starts at 06:00 rather than 00:00.
function eveningMinutes(minutes: number) {
  return (minutes - 6 * 60 + 1440) % 1440;
}

function stayLabel(minutes: number) {
  if (minutes % 60 === 0) return `${minutes / 60} h`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

export default function ParkingCostCompare({
  choices,
  initialArrival = "18:30",
  initialStayMinutes = 120,
  autoDemoStayMinutes = 180,
  stayOptions = defaultStayOptions,
  currency = "GBP",
  locale = "en-GB",
  autoDemo = false,
  className = "",
}: ParkingCostCompareProps) {
  const [arrival, setArrival] = useState(initialArrival);
  const [stayMinutes, setStayMinutes] = useState(initialStayMinutes);
  const interrupted = useRef(false);
  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
      }),
    [currency, locale],
  );

  useEffect(() => {
    if (!autoDemo || autoDemoStayMinutes === initialStayMinutes) return undefined;
    const timer = window.setTimeout(() => {
      if (!interrupted.current) setStayMinutes(autoDemoStayMinutes);
    }, 500);
    return () => window.clearTimeout(timer);
  }, [autoDemo, autoDemoStayMinutes, initialStayMinutes]);

  if (!choices.length) {
    return (
      <section className={`pcc ${className}`.trim()} aria-label="Parking cost compare">
        <p className="pcc-empty">No parking choices are listed.</p>
      </section>
    );
  }

  const arrivalMinutes = minutesOf(arrival, 18 * 60 + 30);
  const arrivalInDay = eveningMinutes(arrivalMinutes);
  const rows = choices.map((choice) => {
    const close = minutesOf(choice.closeTime, 23 * 60);
    const openLongEnough = eveningMinutes(close - 1) + 1 >= arrivalInDay + stayMinutes;
    return {
      choice,
      close,
      openLongEnough,
      cost: openLongEnough ? costFor(choice.rate, stayMinutes) : null,
    };
  });
  const suitable = rows.filter((row) => row.cost !== null);
  const cheapestId = suitable.length
    ? suitable.reduce((best, row) => (row.cost! < best.cost! ? row : best), suitable[0]).choice.id
    : "";
  const nearestId = suitable.length
    ? suitable.reduce((best, row) => (row.choice.walkMinutes < best.choice.walkMinutes ? row : best), suitable[0]).choice.id
    : "";

  const changeArrival = (value: string) => {
    interrupted.current = true;
    setArrival(value);
  };
  const changeStay = (value: string) => {
    interrupted.current = true;
    setStayMinutes(Number(value));
  };

  return (
    <section className={`pcc ${className}`.trim()} aria-label="Parking cost compare">
      <div className="pcc-panel">
        <div className="pcc-controls">
          <label className="pcc-control">
            <span>Arrival</span>
            <input
              type="time"
              name="parking-arrival"
              autoComplete="off"
              inputMode="numeric"
              value={arrival}
              onChange={(event) => changeArrival(event.target.value)}
            />
          </label>
          <label className="pcc-control">
            <span>Stay</span>
            <select name="parking-stay" value={stayMinutes} onChange={(event) => changeStay(event.target.value)}>
              {stayOptions.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {stayLabel(minutes)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="pcc-results" aria-live="polite">
          {rows.map(({ choice, close, openLongEnough, cost }) => {
            const cheapest = choice.id === cheapestId;
            const nearest = choice.id === nearestId;
            const mark = cheapest && nearest ? "Cheapest · nearest" : cheapest ? "Cheapest" : nearest ? "Nearest" : "";
            return (
              <article className="pcc-choice" data-suitable={openLongEnough} key={choice.id}>
                <div className="pcc-choice-top">
                  <h3>{choice.name}</h3>
                  {mark && <span className="pcc-mark">{mark}</span>}
                </div>
                <div className="pcc-choice-meta">
                  <strong key={cost === null ? "not-suitable" : cost}>
                    {cost === null ? "Not suitable" : money.format(cost)}
                  </strong>
                  <span>{choice.walkMinutes} min walk</span>
                  <span>
                    {openLongEnough ? "closes" : "closes first"} {clockTime(close, locale)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
