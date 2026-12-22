"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

import "./glass-bottle-toggle.css";

export type PriceUnit = "glass" | "bottle";

export type ToggleDrink = {
  name: string;
  note: string;
  glassPrice?: number | null;
  bottlePrice: number;
};

export type GlassBottleToggleProps = {
  drinks: ToggleDrink[];
  locale?: string;
  currency?: string;
  title?: string;
  unit?: PriceUnit;
  defaultUnit?: PriceUnit;
  onUnitChange?: (unit: PriceUnit) => void;
  className?: string;
};

function RollingPrice({ text }: { text: string }) {
  const previousRef = useRef(text);
  const previous = previousRef.current;
  const changed = previous !== text;

  useEffect(() => {
    previousRef.current = text;
  }, [text]);

  return (
    <span className="gbt__priceValue">
      <span className="gbt__srOnly">{text}</span>
      <span className="gbt__priceWindow" aria-hidden="true">
        <span key={`${previous}|${text}`} className={changed ? "gbt__priceTrack is-changing" : "gbt__priceTrack"}>
          <span className="gbt__priceLine">{previous}</span>
          <span className="gbt__priceLine">{text}</span>
        </span>
      </span>
    </span>
  );
}

export default function GlassBottleToggle({
  drinks,
  locale = "en-IE",
  currency = "EUR",
  title = "Drinks by the glass or bottle",
  unit,
  defaultUnit = "glass",
  onUnitChange,
  className = "",
}: GlassBottleToggleProps) {
  const groupName = `unit-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [innerUnit, setInnerUnit] = useState<PriceUnit>(defaultUnit);
  const selected = unit ?? innerUnit;
  const formatter = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [locale, currency],
  );

  const choose = (next: PriceUnit) => {
    if (unit === undefined) setInnerUnit(next);
    onUnitChange?.(next);
  };

  const renderChoice = (value: PriceUnit, label: string) => (
    <label className="gbt__choice" data-selected={selected === value ? "true" : "false"}>
      <input
        type="radio"
        name={groupName}
        value={value}
        checked={selected === value}
        onChange={() => choose(value)}
      />
      <span>{label}</span>
    </label>
  );

  return (
    <section className={`gbt ${className}`.trim()} aria-label={title}>
      <div className="gbt__card">
        <div className="gbt__head">
          <div className="gbt__heading">
            <p className="gbt__eyebrow">Drinks list</p>
            <h2>{title}</h2>
          </div>
          <fieldset className="gbt__fieldset">
            <legend className="gbt__srOnly">Price unit</legend>
            <div className="gbt__segment">
              {renderChoice("glass", "Glass")}
              {renderChoice("bottle", "Bottle")}
            </div>
          </fieldset>
        </div>
        <p className="gbt__srOnly" role="status">Showing {selected} prices.</p>

        <ul className="gbt__list">
          {drinks.map((drink) => {
            const bottleOnly = selected === "glass" && (drink.glassPrice === null || drink.glassPrice === undefined);
            const price = selected === "glass" ? drink.glassPrice : drink.bottlePrice;
            return (
              <li className="gbt__row" key={drink.name}>
                <div className="gbt__drink">
                  <strong>{drink.name}</strong>
                  <span>{drink.note}</span>
                </div>
                <div className="gbt__price">
                  {bottleOnly || price === null || price === undefined ? (
                    <span className="gbt__bottleOnly">Bottle only</span>
                  ) : (
                    <RollingPrice text={formatter.format(price)} />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
