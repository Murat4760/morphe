"use client";

import { useId, useRef, useState } from "react";
import "./weekly-dish-rotation.css";

export type RotationDish = {
  name: string;
  note: string;
  allergens: string;
  price: string;
};

export type RotationDay = {
  day: string;
  short: string;
  dishes: RotationDish[];
};

export type WeeklyDishRotationProps = {
  days?: RotationDay[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (index: number) => void;
  className?: string;
};

const defaultDays: RotationDay[] = [
  {
    day: "Monday",
    short: "Mon",
    dishes: [
      { name: "Lentil soup", note: "carrot, cumin and lemon", allergens: "celery", price: "£7" },
      { name: "Chicken rice", note: "herb oil and pickled onion", allergens: "mustard", price: "£14" },
    ],
  },
  {
    day: "Tuesday",
    short: "Tue",
    dishes: [
      { name: "Bean stew", note: "tomato, pepper and thyme", allergens: "celery", price: "£12" },
      { name: "Baked hake", note: "lemon, capers and potato", allergens: "fish", price: "£18" },
    ],
  },
  {
    day: "Wednesday",
    short: "Wed",
    dishes: [
      { name: "Mushroom rice", note: "brown butter and sage", allergens: "milk", price: "£13" },
      { name: "Lamb meatballs", note: "yogurt and cucumber", allergens: "milk, sesame", price: "£16" },
    ],
  },
  {
    day: "Thursday",
    short: "Thu",
    dishes: [
      { name: "Pumpkin soup", note: "toasted seeds and herbs", allergens: "pumpkin seeds", price: "£7" },
      { name: "Beef stew", note: "root vegetables and rice", allergens: "celery", price: "£17" },
    ],
  },
  {
    day: "Friday",
    short: "Fri",
    dishes: [
      { name: "Cured trout", note: "rye crumbs and fennel", allergens: "fish, gluten", price: "£12" },
      { name: "Wood chicken", note: "lemon, garlic and greens", allergens: "mustard", price: "£16" },
    ],
  },
  {
    day: "Saturday",
    short: "Sat",
    dishes: [
      { name: "Aubergine rice", note: "tomato and crisp onions", allergens: "sesame", price: "£13" },
      { name: "Slow lamb", note: "apricot, chickpeas and herbs", allergens: "celery", price: "£19" },
    ],
  },
  {
    day: "Sunday",
    short: "Sun",
    dishes: [
      { name: "Roast squash", note: "grains, greens and dressing", allergens: "gluten, mustard", price: "£14" },
      { name: "Roast beef", note: "potatoes and pan juices", allergens: "celery, milk", price: "£18" },
    ],
  },
];

const clampIndex = (index: number, count: number) => Math.max(0, Math.min(index, count - 1));

export default function WeeklyDishRotation({
  days = defaultDays,
  value,
  defaultValue,
  onValueChange,
  className = "",
}: WeeklyDishRotationProps) {
  const baseId = useId().replace(/:/g, "");
  const tabRefs = useRef(new Map<number, HTMLButtonElement>());
  const [innerValue, setInnerValue] = useState(() => {
    if (defaultValue !== undefined) return defaultValue;
    return (new Date().getDay() + 6) % 7;
  });

  const count = days.length;
  const selected = count ? clampIndex(value ?? innerValue, count) : 0;
  const day = count ? days[selected] : null;

  const selectDay = (index: number, moveFocus = false) => {
    if (!count) return;
    const next = clampIndex(index, count);
    if (value === undefined) setInnerValue(next);
    onValueChange?.(next);
    if (moveFocus) tabRefs.current.get(next)?.focus();
  };

  const rememberTab = (index: number) => (node: HTMLButtonElement | null) => {
    if (node) tabRefs.current.set(index, node);
    else tabRefs.current.delete(index);
  };

  const moveSelection = (key: string) => {
    if (!count) return false;
    let next: number | null = null;
    if (key === "ArrowRight" || key === "ArrowDown") next = (selected + 1) % count;
    if (key === "ArrowLeft" || key === "ArrowUp") next = (selected - 1 + count) % count;
    if (key === "Home") next = 0;
    if (key === "End") next = count - 1;
    if (next === null) return false;
    selectDay(next, true);
    return true;
  };

  return (
    <section className={`wdr-root ${className}`} aria-label="Weekly dish rotation">
      <div className="wdr-card">
        <div className="wdr-head">
          <div>
            <h2 className="wdr-title">Weekly dishes</h2>
            <p className="wdr-subtitle">Lunch set menu</p>
          </div>
          <p className="wdr-time">12:00 to 14:30</p>
        </div>
        <div aria-label="Choose a day" className="wdr-tabs" role="tablist">
          {days.map((item, index) => {
            const tabId = `${baseId}-tab-${index}`;
            const panelId = `${baseId}-panel-${index}`;
            return (
              <button
                aria-controls={panelId}
                aria-selected={selected === index}
                className="wdr-tab"
                id={tabId}
                key={item.day}
                onClick={() => selectDay(index)}
                onKeyDown={(event) => {
                  if (moveSelection(event.key)) event.preventDefault();
                }}
                ref={rememberTab(index)}
                role="tab"
                tabIndex={selected === index ? 0 : -1}
                type="button"
              >
                <span className="wdr-short">{item.short}</span>
                <span className="wdr-full">{item.day}</span>
              </button>
            );
          })}
        </div>
        {day ? (
          <div
            aria-labelledby={`${baseId}-tab-${selected}`}
            className="wdr-panel"
            id={`${baseId}-panel-${selected}`}
            role="tabpanel"
          >
            <div className="wdr-panel-inner" key={day.day}>
              <p className="wdr-dayline">{day.day} · served while it lasts</p>
              <ul className="wdr-dishes">
                {day.dishes.map((dish) => (
                  <li className="wdr-dish" key={dish.name}>
                    <p className="wdr-dishline">
                      <span className="wdr-name">{dish.name}</span>
                      <span aria-hidden="true" className="wdr-dots" />
                      <span className="wdr-price">{dish.price}</span>
                    </p>
                    <p className="wdr-note">{dish.note}</p>
                    <p className="wdr-allergens">Allergens: {dish.allergens}</p>
                  </li>
                ))}
              </ul>
              <p className="wdr-foot">Questions about allergies: 020 555 0100</p>
            </div>
          </div>
        ) : (
          <p className="wdr-empty">No dishes are planned this week.</p>
        )}
      </div>
    </section>
  );
}
