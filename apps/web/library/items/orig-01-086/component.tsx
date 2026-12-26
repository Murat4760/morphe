"use client";

import { useMemo, useState } from "react";
import "./minimum-order-bar.css";

export type MinimumOrderDish = {
  id: string;
  name: string;
  price: number;
};

export type MinimumOrderBarProps = {
  minimum: number;
  dishes: MinimumOrderDish[];
  addedIds?: string[];
  defaultAddedIds?: string[];
  onAddedIdsChange?: (ids: string[]) => void;
  currency?: string;
  locale?: string;
  title?: string;
};

export default function MinimumOrderBar({
  minimum,
  dishes,
  addedIds,
  defaultAddedIds,
  onAddedIdsChange,
  currency = "GBP",
  locale = "en-GB",
  title = "Delivery minimum",
}: MinimumOrderBarProps) {
  const [internalIds, setInternalIds] = useState<string[]>(defaultAddedIds ?? []);
  const activeIds = addedIds ?? internalIds;

  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
      }),
    [currency, locale],
  );

  const activeSet = useMemo(() => new Set(activeIds), [activeIds]);
  const total = dishes.reduce((sum, dish) => sum + (activeSet.has(dish.id) ? dish.price : 0), 0);
  const missing = Math.max(0, minimum - total);
  const progress = minimum > 0 ? Math.max(0, Math.min(1, total / minimum)) : 1;

  const suggestion = useMemo(() => {
    if (missing <= 0) return null;
    const remaining = dishes.filter((dish) => !activeSet.has(dish.id)).sort((a, b) => a.price - b.price);
    return remaining.find((dish) => dish.price >= missing) ?? null;
  }, [activeSet, dishes, missing]);

  const toggleDish = (id: string) => {
    const next = activeSet.has(id) ? activeIds.filter((entry) => entry !== id) : [...activeIds, id];
    if (addedIds === undefined) setInternalIds(next);
    onAddedIdsChange?.(next);
  };

  return (
    <section className="mob" aria-label={title}>
      <div className="mob-card">
        <div className="mob-head">
          <div>
            <p className="mob-kicker">Basket</p>
            <h2 className="mob-title">{title}</h2>
          </div>
          <p className="mob-total">
            <span>{money.format(total)}</span> of {money.format(minimum)}
          </p>
        </div>

        <div
          className="mob-progress"
          role="progressbar"
          aria-label="Delivery minimum progress"
          aria-valuemin={0}
          aria-valuemax={minimum}
          aria-valuenow={Math.min(total, minimum)}
          aria-valuetext={`${money.format(Math.min(total, minimum))} of ${money.format(minimum)}`}
        >
          <span className="mob-fill" style={{ transform: `scaleX(${progress})` }} />
        </div>

        <div className="mob-state" role="status">
          {missing > 0 ? (
            <>
              <strong>{money.format(missing)} to go for delivery.</strong>
              {suggestion && (
                <span>
                  Add {suggestion.name} ({money.format(suggestion.price)}) to close the gap.
                </span>
              )}
            </>
          ) : (
            <strong>Delivery available.</strong>
          )}
        </div>

        <div className="mob-dishes" aria-label="Small dishes">
          {dishes.map((dish) => {
            const active = activeSet.has(dish.id);
            return (
              <button type="button" aria-pressed={active} data-active={active} key={dish.id} onClick={() => toggleDish(dish.id)}>
                <span className="mob-dish-name">{dish.name}</span>
                <span className="mob-dish-price">{money.format(dish.price)}</span>
                <span className="mob-dish-action">{active ? "Added" : "Add"}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
