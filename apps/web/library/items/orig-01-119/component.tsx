"use client";

import { useId, useMemo, useState } from "react";
import "./pizza-size-rings.css";

export type PizzaSize = {
  id: string;
  name: string;
  diameterCm: number;
  slices: number;
  feeds: string;
  serves: number;
  price: number;
};

export type PizzaSizeRingsProps = {
  sizes?: PizzaSize[];
  plateCm?: number;
  currency?: string;
  locale?: string;
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectedIdChange?: (id: string) => void;
  reducedMotion?: boolean;
  className?: string;
};

const fallbackSizes: PizzaSize[] = [
  { id: "small", name: "Small", diameterCm: 24, slices: 6, feeds: "1–2 people", serves: 2, price: 11 },
  { id: "medium", name: "Medium", diameterCm: 30, slices: 8, feeds: "2–3 people", serves: 3, price: 15 },
  { id: "large", name: "Large", diameterCm: 36, slices: 10, feeds: "3–4 people", serves: 4, price: 19 },
];

function sliceSpokes(count: number, centre: number, radius: number) {
  const safeCount = Math.max(1, Math.round(count));
  return Array.from({ length: safeCount }, (_, index) => {
    const angle = (index / safeCount) * Math.PI * 2 - Math.PI / 2;
    return {
      x2: centre + Math.cos(angle) * radius,
      y2: centre + Math.sin(angle) * radius,
    };
  });
}

export default function PizzaSizeRings({
  sizes = fallbackSizes,
  plateCm = 26,
  currency = "EUR",
  locale = "en-GB",
  selectedId,
  defaultSelectedId,
  onSelectedIdChange,
  reducedMotion,
  className = "",
}: PizzaSizeRingsProps) {
  const groupName = useId();
  const [innerSelected, setInnerSelected] = useState(defaultSelectedId ?? sizes[0]?.id ?? "");
  const activeId = selectedId ?? innerSelected;
  const activeSize = sizes.find((size) => size.id === activeId) ?? sizes[0];
  const diagramOrder = useMemo(() => [...sizes].sort((a, b) => b.diameterCm - a.diameterCm), [sizes]);
  const widest = Math.max(plateCm, ...sizes.map((size) => size.diameterCm), 1);
  const centre = 60;
  const unit = 108 / widest;
  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      }),
    [currency, locale],
  );

  if (!activeSize) return null;

  const choose = (id: string) => {
    if (selectedId === undefined) setInnerSelected(id);
    onSelectedIdChange?.(id);
  };

  const activeRadius = (activeSize.diameterCm / 2) * unit;
  const perPerson = activeSize.serves > 0 ? activeSize.price / activeSize.serves : activeSize.price;

  return (
    <section
      className={`psr${reducedMotion ? " psr--reduced" : ""}${className ? ` ${className}` : ""}`}
      aria-label="Pizza size comparison"
    >
      <div className="psr__card">
        <div className="psr__stage">
          <svg className="psr__diagram" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
            <circle
              className="psr__plate"
              cx={centre}
              cy={centre}
              r={(plateCm / 2) * unit}
            />
            {diagramOrder.map((size) => (
              <circle
                aria-hidden="true"
                className={`psr__pizza${size.id === activeSize.id ? " is-selected" : ""}`}
                cx={centre}
                cy={centre}
                key={size.id}
                r={(size.diameterCm / 2) * unit}
              />
            ))}
            <circle
              aria-hidden="true"
              className="psr__growth"
              cx={centre}
              cy={centre}
              key={`growth-${activeSize.id}`}
              r={activeRadius}
            />
            {sliceSpokes(activeSize.slices, centre, activeRadius).map((spoke, index) => (
              <line
                className="psr__slice"
                key={`${activeSize.id}-slice-${index}`}
                x1={centre}
                y1={centre}
                x2={spoke.x2}
                y2={spoke.y2}
              />
            ))}
            <circle className="psr__centre" cx={centre} cy={centre} r="1.7" />
          </svg>

          <div className="psr__details" aria-live="polite">
            <h2 className="psr__name">{activeSize.name}</h2>
            <p className="psr__diameter">{activeSize.diameterCm} cm across</p>
            <dl className="psr__facts">
              <div>
                <dt>Slices</dt>
                <dd>{activeSize.slices}</dd>
              </div>
              <div>
                <dt>Feeds</dt>
                <dd>{activeSize.feeds}</dd>
              </div>
              <div>
                <dt>Price a head</dt>
                <dd>{money.format(perPerson)}</dd>
              </div>
            </dl>
            <p className="psr__plate-note">
              <svg className="psr__plate-key" viewBox="0 0 14 4" aria-hidden="true" focusable="false">
                <path d="M0 2h14" />
              </svg>
              {plateCm} cm dinner plate
            </p>
          </div>
        </div>

        <fieldset className="psr__options">
          <legend className="psr__legend">Pizza size</legend>
          {sizes.map((size) => (
            <label className="psr__option" key={size.id}>
              <input
                checked={size.id === activeSize.id}
                name={groupName}
                onChange={() => choose(size.id)}
                type="radio"
                value={size.id}
              />
              <span className="psr__option-box">
                <span className="psr__option-name">{size.name}</span>
                <span className="psr__option-size">{size.diameterCm} cm</span>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
