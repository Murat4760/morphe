"use client";

import { useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import "./event-budget-estimate.css";

export type MenuLevelRate = {
  id: string;
  label: string;
  perGuestMin: number;
  perGuestMax: number;
};

export type RoomRate = {
  id: string;
  label: string;
  feeMin: number;
  feeMax: number;
};

type EventBudgetEstimateProps = {
  menuLevels: MenuLevelRate[];
  rooms: RoomRate[];
  guests?: number;
  defaultGuests?: number;
  budget?: number;
  defaultBudget?: number;
  menuLevel?: string;
  defaultMenuLevel?: string;
  room?: string;
  defaultRoom?: string;
  minGuests?: number;
  maxGuests?: number;
  minBudget?: number;
  maxBudget?: number;
  guestStep?: number;
  budgetStep?: number;
  currency?: string;
  locale?: string;
  title?: string;
  onGuestsChange?: (guests: number) => void;
  onBudgetChange?: (budget: number) => void;
  onMenuLevelChange?: (menuLevel: string) => void;
  onRoomChange?: (room: string) => void;
  className?: string;
};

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

function useControlledValue<T>(controlled: T | undefined, fallback: T, onChange?: (value: T) => void) {
  const [internal, setInternal] = useState(fallback);
  const value = controlled === undefined ? internal : controlled;
  const setValue = (next: T) => {
    if (controlled === undefined) setInternal(next);
    onChange?.(next);
  };
  return [value, setValue] as const;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function stepped(value: number, min: number, max: number, step: number) {
  const safeStep = step > 0 ? step : 1;
  return clamp(Math.round(value / safeStep) * safeStep, min, max);
}

type NumberInputProps = {
  id: string;
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  label: string;
  onChange: (value: number) => void;
};

function NumberInput({ id, name, value, min, max, step, label, onChange }: NumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      id={id}
      className="ebe-number"
      type="number"
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      name={name}
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={draft ?? String(value)}
      onFocus={() => setDraft(String(value))}
      onChange={(event) => {
        const text = event.target.value;
        setDraft(text);
        if (!text.trim()) return;
        const next = Number(text);
        if (Number.isFinite(next)) onChange(next);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

export default function EventBudgetEstimate({
  menuLevels,
  rooms,
  guests,
  defaultGuests = 24,
  budget,
  defaultBudget = 2000,
  menuLevel,
  defaultMenuLevel,
  room,
  defaultRoom,
  minGuests = 8,
  maxGuests = 60,
  minBudget = 500,
  maxBudget = 4000,
  guestStep = 1,
  budgetStep = 50,
  currency = "GBP",
  locale = "en-GB",
  title = "Event budget",
  onGuestsChange,
  onBudgetChange,
  onMenuLevelChange,
  onRoomChange,
  className = "",
}: EventBudgetEstimateProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);
  const idBase = useId().replace(/:/g, "");
  const firstMenu = menuLevels[0]?.id ?? "";
  const firstRoom = rooms[0]?.id ?? "";
  const [activeGuests, setActiveGuests] = useControlledValue(
    guests,
    stepped(defaultGuests, minGuests, maxGuests, guestStep),
    onGuestsChange,
  );
  const [activeBudget, setActiveBudget] = useControlledValue(
    budget,
    stepped(defaultBudget, minBudget, maxBudget, budgetStep),
    onBudgetChange,
  );
  const [activeMenuLevel, setActiveMenuLevel] = useControlledValue(
    menuLevel,
    defaultMenuLevel ?? firstMenu,
    onMenuLevelChange,
  );
  const [activeRoom, setActiveRoom] = useControlledValue(room, defaultRoom ?? firstRoom, onRoomChange);

  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }),
    [currency, locale],
  );

  const menu = menuLevels.find((level) => level.id === activeMenuLevel) ?? menuLevels[0];
  const space = rooms.find((entry) => entry.id === activeRoom) ?? rooms[0];

  if (!menu || !space) {
    return (
      <section ref={rootRef} className={`ebe ${className}`.trim()} aria-label={title}>
        <div className="ebe-card">
          <p className="ebe-empty">Estimate rates are not available.</p>
        </div>
      </section>
    );
  }

  const guestCount = stepped(activeGuests, minGuests, maxGuests, guestStep);
  const budgetValue = stepped(activeBudget, minBudget, maxBudget, budgetStep);
  const guestsMin = guestCount * menu.perGuestMin;
  const guestsMax = guestCount * menu.perGuestMax;
  const totalMin = guestsMin + space.feeMin;
  const totalMax = guestsMax + space.feeMax;
  const scaleMax = Math.max(totalMax * 1.08, budgetValue * 1.06, 1);
  const startPct = clamp((totalMin / scaleMax) * 100, 0, 100);
  const endPct = clamp((totalMax / scaleMax) * 100, 0, 100);
  const spanPct = Math.max(1, endPct - startPct);
  const budgetPct = clamp((budgetValue / scaleMax) * 100, 0, 100);

  const rangeText = `${money.format(totalMin)} to ${money.format(totalMax)}`;
  const budgetLine =
    budgetValue < totalMin
      ? `${money.format(totalMin - budgetValue)} under the low estimate`
      : budgetValue > totalMax
        ? `${money.format(budgetValue - totalMax)} above the high estimate`
        : "Budget sits inside the estimate";

  const chooseGuests = (value: number) => setActiveGuests(stepped(value, minGuests, maxGuests, guestStep));
  const chooseBudget = (value: number) => setActiveBudget(stepped(value, minBudget, maxBudget, budgetStep));
  const menuId = `${idBase}-menu`;
  const roomId = `${idBase}-room`;
  const guestsRangeId = `${idBase}-guests-range`;
  const budgetRangeId = `${idBase}-budget-range`;

  return (
    <section
      ref={rootRef}
      className={`ebe ${className}`.trim()}
      data-motion={reduced === false ? "full" : "reduced"}
      aria-label={title}
    >
      <div className="ebe-card">
        <div className="ebe-controls">
          <div className="ebe-control-row">
            <div className="ebe-field ebe-select-field">
              <label className="ebe-label" htmlFor={menuId}>
                Menu
              </label>
              <select
                id={menuId}
                name="menu-level"
                value={activeMenuLevel}
                onChange={(event) => setActiveMenuLevel(event.target.value)}
              >
                {menuLevels.map((level) => (
                  <option value={level.id} key={level.id}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="ebe-field ebe-select-field">
              <label className="ebe-label" htmlFor={roomId}>
                Room
              </label>
              <select id={roomId} name="room" value={activeRoom} onChange={(event) => setActiveRoom(event.target.value)}>
                {rooms.map((entry) => (
                  <option value={entry.id} key={entry.id}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="ebe-control-row">
            <div className="ebe-field ebe-slider-field">
              <label className="ebe-label" htmlFor={guestsRangeId}>
                Guests
              </label>
              <input
                id={guestsRangeId}
                type="range"
                name="guests"
                min={minGuests}
                max={maxGuests}
                step={guestStep}
                value={guestCount}
                onChange={(event) => chooseGuests(Number(event.target.value))}
              />
              <NumberInput
                id={`${idBase}-guests-number`}
                name="guests-number"
                value={guestCount}
                min={minGuests}
                max={maxGuests}
                step={guestStep}
                label="Guests as a number"
                onChange={chooseGuests}
              />
            </div>

            <div className="ebe-field ebe-slider-field">
              <label className="ebe-label" htmlFor={budgetRangeId}>
                Budget
              </label>
              <input
                id={budgetRangeId}
                type="range"
                name="budget"
                min={minBudget}
                max={maxBudget}
                step={budgetStep}
                value={budgetValue}
                onChange={(event) => chooseBudget(Number(event.target.value))}
              />
              <NumberInput
                id={`${idBase}-budget-number`}
                name="budget-number"
                value={budgetValue}
                min={minBudget}
                max={maxBudget}
                step={budgetStep}
                label="Budget as a number"
                onChange={chooseBudget}
              />
            </div>
          </div>
        </div>

        <div className="ebe-result">
          <div className="ebe-result-head">
            <div className="ebe-result-title">
              <p>Sample estimate</p>
              <h2>{title}</h2>
            </div>
            <output className="ebe-range" aria-label="Estimated price range">
              {rangeText}
            </output>
          </div>

          <div className="ebe-track" aria-hidden="true">
            <span
              className="ebe-estimate-fill"
              style={{ transform: `translateX(${startPct}%) scaleX(${spanPct / 100})` }}
            />
            <span className="ebe-budget-position" style={{ transform: `translateX(${budgetPct}%)` }}>
              <span className="ebe-budget-mark" />
            </span>
          </div>

          <p className="ebe-budget-line" role="status">
            {budgetLine}
          </p>

          <dl className="ebe-lines">
            <div>
              <dt>Guests</dt>
              <dd>{`${money.format(guestsMin)} to ${money.format(guestsMax)}`}</dd>
            </div>
            <div>
              <dt>Menu</dt>
              <dd>{`${money.format(menu.perGuestMin)} to ${money.format(menu.perGuestMax)} each`}</dd>
            </div>
            <div>
              <dt>Room</dt>
              <dd>{`${money.format(space.feeMin)} to ${money.format(space.feeMax)}`}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
