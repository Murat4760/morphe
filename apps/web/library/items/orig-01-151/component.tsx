"use client";

import { useId, useState } from "react";

import "./coffee-drink-layers.css";

export type CoffeePart = "water" | "espresso" | "milk" | "foam";

export type CoffeeDrink = {
  id: string;
  label: string;
  note?: string;
  parts: Partial<Record<CoffeePart, number>>;
};

type CoffeeDrinkLayersProps = {
  drinks: CoffeeDrink[];
  capacityMl?: number;
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectedIdChange?: (id: string) => void;
  className?: string;
};

const partOrder: CoffeePart[] = ["water", "espresso", "milk", "foam"];

const partLabels: Record<CoffeePart, string> = {
  water: "Water",
  espresso: "Espresso",
  milk: "Milk",
  foam: "Foam",
};

function drinkTotal(drink: CoffeeDrink) {
  return partOrder.reduce((total, part) => total + Math.max(0, drink.parts[part] ?? 0), 0);
}

export default function CoffeeDrinkLayers({
  drinks,
  capacityMl,
  selectedId,
  defaultSelectedId,
  onSelectedIdChange,
  className = "",
}: CoffeeDrinkLayersProps) {
  const radioName = useId();
  const [innerSelected, setInnerSelected] = useState(defaultSelectedId ?? drinks[0]?.id ?? "");
  const requestedId = selectedId ?? innerSelected;
  const selected = drinks.find((drink) => drink.id === requestedId) ?? drinks[0];

  if (!selected) {
    return (
      <section className={`cdl ${className}`.trim()} aria-label="Coffee drink layers">
        <p className="cdl-empty">No coffee drinks are listed.</p>
      </section>
    );
  }

  const largestTotal = Math.max(...drinks.map(drinkTotal), 1);
  const capacity = Math.max(1, capacityMl ?? largestTotal);
  const total = drinkTotal(selected);

  const choose = (id: string) => {
    if (selectedId === undefined) setInnerSelected(id);
    onSelectedIdChange?.(id);
  };

  let used = 0;
  const layers = partOrder.map((part) => {
    const ml = Math.max(0, selected.parts[part] ?? 0);
    const bottom = Math.min(100, (used / capacity) * 100);
    used += ml;
    const height = Math.min(100, (ml / capacity) * 100);
    return { part, ml, bottom, height };
  });

  return (
    <section className={`cdl ${className}`.trim()} aria-label="Coffee drink layers">
      <div className="cdl-shell">
        <div className="cdl-options" role="radiogroup" aria-label="Choose a coffee drink">
          {drinks.map((drink) => (
            <label className="cdl-option" key={drink.id}>
              <input
                type="radio"
                name={radioName}
                value={drink.id}
                checked={drink.id === selected.id}
                onChange={() => choose(drink.id)}
              />
              <span>{drink.label}</span>
            </label>
          ))}
        </div>

        <div className="cdl-body">
          <div className="cdl-visual" aria-hidden="true">
            <div className="cdl-cup">
              <div className="cdl-layers">
                {layers.map((layer) => (
                  <div
                    className="cdl-layer-position"
                    data-part={layer.part}
                    key={layer.part}
                    style={{ transform: `translateY(${layer.bottom === 0 ? "0" : `-${layer.bottom}%`})` }}
                  >
                    <div
                      className={`cdl-layer-fill cdl-fill-${layer.part}`}
                      style={{
                        clipPath: `inset(${Math.max(0, 100 - layer.height)}% 0 0 0)`,
                        opacity: layer.height > 0.2 ? 1 : 0,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
            <span className="cdl-capacity">{capacity} ml cup</span>
          </div>

          <div className="cdl-recipe">
            <div className="cdl-recipe-head">
              <h2>{selected.label}</h2>
              <p>{total} ml</p>
            </div>
            <ul aria-label={`${selected.label} recipe`}>
              {partOrder
                .filter((part) => (selected.parts[part] ?? 0) > 0)
                .map((part) => (
                  <li key={part}>
                    <span className={`cdl-swatch cdl-swatch-${part}`} aria-hidden="true" />
                    <span className="cdl-part-name">{partLabels[part]}</span>
                    <strong>{selected.parts[part]} ml</strong>
                  </li>
                ))}
            </ul>
            {selected.note && <p className="cdl-note">{selected.note}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
