"use client";

import { useId, useMemo, useState } from "react";
import "./heat-tolerance-filter.css";

export type HeatLevel = {
  value: number;
  word: string;
};

export type HeatDish = {
  name: string;
  level: number;
  note?: string;
};

export type HeatToleranceFilterProps = {
  levels?: HeatLevel[];
  dishes?: HeatDish[];
  defaultTolerance?: number;
  tolerance?: number;
  onToleranceChange?: (index: number) => void;
  label?: string;
  className?: string;
};

const defaultLevels: HeatLevel[] = [
  { value: 0, word: "mild" },
  { value: 1, word: "warm" },
  { value: 2, word: "hot" },
  { value: 3, word: "fiery" },
];

const defaultDishes: HeatDish[] = [
  { name: "Tomato soup", level: 0 },
  { name: "Herb chicken", level: 0 },
  { name: "Pepper paneer", level: 1 },
  { name: "Harissa lamb", level: 2 },
  { name: "Vindaloo", level: 3 },
];

export default function HeatToleranceFilter({
  levels = defaultLevels,
  dishes = defaultDishes,
  defaultTolerance,
  tolerance,
  onToleranceChange,
  label = "How hot can you go?",
  className = "",
}: HeatToleranceFilterProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const count = levels.length;
  const last = Math.max(0, count - 1);
  const [inner, setInner] = useState(() => Math.min(last, Math.max(0, defaultTolerance ?? Math.ceil(last / 2))));
  const index = tolerance === undefined ? inner : Math.min(last, Math.max(0, Math.round(tolerance)));

  const current = levels[index] ?? levels[0];
  const marks = useMemo(
    () => levels.map((level, i) => ({ ...level, pct: last === 0 ? 0 : (i / last) * 100, on: i <= index })),
    [levels, last, index]
  );

  const inRange = useMemo(() => dishes.filter((dish) => dish.level <= current.value).length, [dishes, current]);

  const choose = (next: number) => {
    const clamped = Math.min(last, Math.max(0, next));
    if (tolerance === undefined) setInner(clamped);
    onToleranceChange?.(clamped);
  };

  const fillPct = last === 0 ? 0 : (index / last) * 100;

  return (
    <div className={`heat-filter ${className}`.trim()}>
      <div className="heat-filter__head">
        <label className="heat-filter__label" htmlFor={`${uid}-range`}>
          {label}
        </label>
        <output className="heat-filter__word" htmlFor={`${uid}-range`}>
          {current.word}
        </output>
      </div>

      <div className="heat-filter__thermo">
        <div className="heat-filter__tube" aria-hidden="true">
          <span className="heat-filter__bulb" />
          <span className="heat-filter__fill" style={{ width: `${fillPct}%` }} />
          <span className="heat-filter__thumb" style={{ left: `${fillPct}%` }} />
        </div>
        <input
          id={`${uid}-range`}
          className="heat-filter__range"
          type="range"
          min={0}
          max={last}
          step={1}
          value={index}
          aria-valuetext={current.word}
          onChange={(event) => choose(Number(event.target.value))}
        />
      </div>

      <div className="heat-filter__marks" aria-hidden="true">
        {marks.map((mark, i) => (
          <span
            key={`${mark.word}-${i}`}
            className={`heat-filter__mark${mark.on ? " is-on" : ""}`}
            style={{ left: `${mark.pct}%` }}
          >
            <span className="heat-filter__tick" />
            <span className="heat-filter__markword">{mark.word}</span>
          </span>
        ))}
      </div>

      <p className="heat-filter__count" aria-live="polite">
        {inRange} of {dishes.length} dishes in range
      </p>

      <ul className="heat-filter__dishes">
        {dishes.map((dish) => {
          const over = dish.level > current.value;
          const word = levels.find((level) => level.value === dish.level)?.word ?? "hot";
          return (
            <li
              key={dish.name}
              className={`heat-filter__dish${over ? " is-over" : ""}`}
              aria-label={over ? `${dish.name}, ${word}, above your heat level` : `${dish.name}, ${word}`}
            >
              <span className="heat-filter__dishname">{dish.name}</span>
              <span className="heat-filter__dishword">{over ? `${word}, too hot` : word}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
