"use client";

import { useCallback, useId, useMemo, useState, type CSSProperties } from "react";
import "./tray-estimator.css";

export type TrayDishRule = {
  id: string;
  name: string;
  share: number;
};

export type TrayEventRule = {
  id: string;
  label: string;
  portionsPerGuest: number;
  dishes: TrayDishRule[];
};

export type TrayEstimate = TrayDishRule & {
  portions: number;
  trays: number;
};

export type TrayEstimatorProps = {
  headcount: number;
  eventType: string;
  rules: TrayEventRule[];
  onHeadcountChange: (guests: number) => void;
  onEventTypeChange: (eventType: string) => void;
  traySize?: number;
  minGuests?: number;
  maxGuests?: number;
  title?: string;
};

const clampGuests = (value: number, min: number, max: number) => {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
};

export function estimateTrays(headcount: number, rule: TrayEventRule, traySize = 8): TrayEstimate[] {
  const portionsNeeded = Math.max(0, headcount) * Math.max(0, rule.portionsPerGuest);
  return rule.dishes.map((dish) => {
    const portions = Math.ceil(portionsNeeded * Math.max(0, dish.share));
    return {
      ...dish,
      portions,
      trays: portions === 0 ? 0 : Math.max(1, Math.ceil(portions / traySize)),
    };
  });
}

export function useTrayEstimatorState(rules: TrayEventRule[], initialGuests = 12, initialEventType?: string) {
  const firstEvent = rules[0]?.id ?? "";
  const [headcount, setHeadcount] = useState(initialGuests);
  const [eventType, setEventType] = useState(initialEventType ?? firstEvent);

  const changeHeadcount = useCallback((guests: number) => {
    setHeadcount(guests);
  }, []);

  const changeEventType = useCallback(
    (nextType: string) => {
      if (rules.some((rule) => rule.id === nextType)) setEventType(nextType);
    },
    [rules],
  );

  return useMemo(
    () => ({ headcount, eventType, changeHeadcount, changeEventType }),
    [headcount, eventType, changeHeadcount, changeEventType],
  );
}

function RollingNumber({ value }: { value: number }) {
  return (
    <span className="tray-number-window">
      <span className="tray-number-roll" key={value}>
        {value}
      </span>
    </span>
  );
}

export default function TrayEstimator({
  headcount,
  eventType,
  rules,
  onHeadcountChange,
  onEventTypeChange,
  traySize = 8,
  minGuests = 4,
  maxGuests = 80,
  title = "Tray estimator",
}: TrayEstimatorProps) {
  const baseId = useId();
  const guestsId = `${baseId}-guests`;
  const eventId = `${baseId}-event`;
  const activeRule = rules.find((rule) => rule.id === eventType) ?? rules[0];
  const guests = clampGuests(headcount, minGuests, maxGuests);
  const estimates = useMemo(
    () => (activeRule ? estimateTrays(guests, activeRule, traySize) : []),
    [activeRule, guests, traySize],
  );
  const totalPortions = estimates.reduce((sum, dish) => sum + dish.portions, 0);

  if (!activeRule) return null;

  return (
    <section className="tray" aria-label={title}>
      <div className="tray-card">
        <div className="tray-head">
          <div className="tray-heading">
            <p className="tray-kicker">Catering count</p>
            <h2 className="tray-title">{title}</h2>
          </div>
          <output className="tray-total" aria-live="polite">
            <strong>{totalPortions}</strong> portions
          </output>
        </div>

        <div className="tray-controls">
          <label className="tray-control tray-control-guests" htmlFor={guestsId}>
            <span>Guests</span>
            <input
              id={guestsId}
              name="tray-guests"
              type="number"
              inputMode="numeric"
              autoComplete="off"
              min={minGuests}
              max={maxGuests}
              value={guests}
              onChange={(event) => onHeadcountChange(clampGuests(event.target.valueAsNumber, minGuests, maxGuests))}
            />
          </label>
          <label className="tray-control" htmlFor={eventId}>
            <span>Event type</span>
            <select
              id={eventId}
              name="tray-event"
              autoComplete="off"
              value={activeRule.id}
              onChange={(event) => onEventTypeChange(event.target.value)}
            >
              {rules.map((rule) => (
                <option key={rule.id} value={rule.id}>
                  {rule.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="tray-results" aria-live="polite" key={activeRule.id}>
          {estimates.map((dish, index) => (
            <article className="tray-dish" style={{ "--dish-index": index } as CSSProperties} key={dish.id}>
              <div className="tray-count">
                <RollingNumber value={dish.trays} />
                <span>{dish.trays === 1 ? "tray" : "trays"}</span>
              </div>
              <h3>{dish.name}</h3>
              <p>{dish.portions} portions</p>
            </article>
          ))}
        </div>

        <p className="tray-rule">
          Rule: one tray serves {traySize}. Every dish rounds up.
        </p>
      </div>
    </section>
  );
}
