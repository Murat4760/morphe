"use client";

import { useId, useState } from "react";

import "./exploded-dish-layers.css";

export type DishLayer = {
  id: string;
  name: string;
  pattern: "bread" | "beans" | "egg" | "greens" | "cheese";
};

export type ExplodedDishLayersProps = {
  dishName?: string;
  layers?: DishLayer[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  className?: string;
};

const fallbackLayers: DishLayer[] = [
  { id: "top-bread", name: "Top bread", pattern: "bread" },
  { id: "leaves", name: "Leaves", pattern: "greens" },
  { id: "egg", name: "Egg", pattern: "egg" },
  { id: "beans", name: "Beans", pattern: "beans" },
  { id: "bottom-bread", name: "Bottom bread", pattern: "bread" },
];

function clampValue(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

function spreadText(value: number) {
  if (value <= 0) return "Closed";
  if (value >= 100) return "Open";
  return `${Math.round(value)}% open`;
}

export default function ExplodedDishLayers({
  dishName = "Layered lunch sandwich",
  layers = fallbackLayers,
  value,
  defaultValue = 0,
  onValueChange,
  className = "",
}: ExplodedDishLayersProps) {
  const baseId = useId().replace(/:/g, "");
  const inputId = `${baseId}-gap`;
  const outputId = `${baseId}-gap-value`;
  const controlled = value !== undefined;
  const [innerValue, setInnerValue] = useState(() => clampValue(defaultValue));
  const spread = clampValue(controlled ? Number(value) : innerValue);
  const shownLayers = layers.slice(0, 6);
  const sceneLayers = [...shownLayers].reverse();

  const setSpread = (nextValue: number) => {
    const next = clampValue(nextValue);
    if (!controlled) setInnerValue(next);
    onValueChange?.(next);
  };

  if (!shownLayers.length) {
    return (
      <section className={`edl ${className}`.trim()}>
        <p className="edl-empty">No layers are available for this dish.</p>
      </section>
    );
  }

  return (
    <section className={`edl ${className}`.trim()} aria-label={`${dishName} layers`}>
      <div className="edl-card">
        <div className="edl-head">
          <h2>{dishName}</h2>
          <p>{spreadText(spread)}</p>
        </div>

        <div className="edl-main">
          <div className="edl-scene" aria-hidden="true">
            <div className="edl-stack">
              {sceneLayers.map((layer, sceneIndex) => {
                const step = 1.15 + (spread / 100) * (10.4 / Math.max(1, sceneLayers.length - 1));
                const lift = sceneIndex * step;
                return (
                  <div
                    className="edl-layer"
                    data-pattern={layer.pattern}
                    key={layer.id}
                    style={{ transform: `translate(-50%, -50%) translateZ(${lift}cqw)` }}
                  >
                    <span className="edl-layer-base" />
                    <span className="edl-layer-top" />
                  </div>
                );
              })}
            </div>
          </div>

          <ol className="edl-labels" aria-label={`${dishName} layer names`}>
            {shownLayers.map((layer) => (
              <li key={layer.id}>
                <span className="edl-leader" aria-hidden="true" />
                <span className="edl-name">{layer.name}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="edl-control">
          <label htmlFor={inputId}>Layer gap</label>
          <input
            aria-describedby={outputId}
            autoComplete="off"
            id={inputId}
            max="100"
            min="0"
            name="dish-layer-gap"
            onChange={(event) => setSpread(Number(event.target.value))}
            step="1"
            type="range"
            value={spread}
          />
          <output htmlFor={inputId} id={outputId}>
            {spreadText(spread)}
          </output>
        </div>
      </div>
    </section>
  );
}
