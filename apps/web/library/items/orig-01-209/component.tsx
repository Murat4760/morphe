"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import "./kitchen-unit-converter.css";

export type KitchenUnit = "grams" | "cups" | "spoons";

export type KitchenIngredient = {
  id: string;
  name: string;
  cupGrams: number;
  spoonGrams: number;
};

export type KitchenConversion = {
  ingredientId: string;
  amount: string;
  unit: KitchenUnit;
};

export type KitchenUnitConverterProps = {
  ingredients?: KitchenIngredient[];
  value?: KitchenConversion;
  defaultValue?: KitchenConversion;
  onChange?: (value: KitchenConversion) => void;
  className?: string;
};

export const defaultIngredients: KitchenIngredient[] = [
  { id: "flour", name: "Plain flour", cupGrams: 120, spoonGrams: 8 },
  { id: "sugar", name: "Caster sugar", cupGrams: 200, spoonGrams: 12 },
  { id: "rice", name: "White rice", cupGrams: 185, spoonGrams: 12 },
  { id: "honey", name: "Honey", cupGrams: 340, spoonGrams: 21 },
];

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useIsomorphicLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const fallbackConversion: KitchenConversion = {
  ingredientId: "flour",
  amount: "240",
  unit: "grams",
};

function roundToStep(value: number, step: number) {
  return Math.round(value / step) * step;
}

function formatNumber(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

function formatGrams(value: number) {
  const rounded = roundToStep(value, 1);
  return `${formatNumber(Math.max(0, rounded))} g`;
}

function formatCups(value: number) {
  const rounded = roundToStep(value, 0.25);
  return `${formatNumber(Math.max(0, rounded))} ${rounded > 0 && rounded <= 1 ? "cup" : "cups"}`;
}

function formatSpoons(value: number) {
  const rounded = roundToStep(value, 0.5);
  return `${formatNumber(Math.max(0, rounded))} ${rounded > 0 && rounded <= 1 ? "spoon" : "spoons"}`;
}

function parseAmount(amount: string) {
  if (!amount.trim()) return { value: 0, error: "Enter an amount." };
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) return { value: 0, error: "Use a number above zero." };
  if (value > 5000) return { value, error: "Use 5000 or less." };
  return { value, error: "" };
}

export default function KitchenUnitConverter({
  ingredients = defaultIngredients,
  value,
  defaultValue = fallbackConversion,
  onChange,
  className = "",
}: KitchenUnitConverterProps) {
  const id = useId();
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const current = value ?? innerValue;
  const ingredient = ingredients.find((entry) => entry.id === current.ingredientId) ?? ingredients[0] ?? defaultIngredients[0];
  const amount = parseAmount(current.amount);

  const result = useMemo(() => {
    if (amount.error) return null;
    const grams = current.unit === "grams"
      ? amount.value
      : current.unit === "cups"
        ? amount.value * ingredient.cupGrams
        : amount.value * ingredient.spoonGrams;
    return {
      grams,
      cups: grams / ingredient.cupGrams,
      spoons: grams / ingredient.spoonGrams,
    };
  }, [amount.error, amount.value, current.unit, ingredient]);

  const commit = (patch: Partial<KitchenConversion>) => {
    const next = { ...current, ...patch };
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  };

  const conversionKey = result
    ? `${ingredient.id}-${current.amount}-${current.unit}-${Math.round(result.grams * 10)}`
    : `${ingredient.id}-${current.amount}-${current.unit}-empty`;
  const tilt = result && result.grams >= ingredient.cupGrams ? "right" : "left";
  const errorId = `${id}-amount-error`;
  const inputId = `${id}-amount`;
  const unitId = `${id}-unit`;
  const ingredientId = `${id}-ingredient`;

  return (
    <section aria-label="Kitchen unit converter" className={`kuc ${className}`.trim()} data-motion={reduced === true ? "still" : "full"} ref={rootRef}>
      <div className="kuc-inner">
      <div className="kuc-heading">
        <p className="kuc-title">Kitchen converter</p>
        <p className="kuc-unit-note">spoon = tablespoon</p>
      </div>

      <div className="kuc-controls">
        <div className="kuc-field">
          <label htmlFor={inputId}>Amount</label>
          <input
            aria-describedby={amount.error ? errorId : undefined}
            aria-invalid={Boolean(amount.error)}
            autoComplete="off"
            id={inputId}
            inputMode="decimal"
            min="0"
            onChange={(event) => commit({ amount: event.target.value })}
            step="0.5"
            type="number"
            value={current.amount}
          />
        </div>
        <div className="kuc-field">
          <label htmlFor={unitId}>Unit</label>
          <select id={unitId} onChange={(event) => commit({ unit: event.target.value as KitchenUnit })} value={current.unit}>
            <option value="grams">grams</option>
            <option value="cups">cups</option>
            <option value="spoons">spoons</option>
          </select>
        </div>
        <div className="kuc-field">
          <label htmlFor={ingredientId}>Ingredient</label>
          <select id={ingredientId} onChange={(event) => commit({ ingredientId: event.target.value })} value={ingredient.id}>
            {ingredients.map((entry) => (
              <option key={entry.id} value={entry.id}>{entry.name}</option>
            ))}
          </select>
        </div>
      </div>
      {amount.error && <p className="kuc-error" id={errorId}>{amount.error}</p>}

      <div className="kuc-result-row">
        <svg aria-hidden="true" className="kuc-balance" data-tilt={tilt} focusable="false" viewBox="0 0 100 58">
          <path className="kuc-stand" d="M50 21v25M39 51h22" />
          <path className="kuc-base" d="M32 54h36" />
          <g className="kuc-beam" key={conversionKey}>
            <path className="kuc-metal" d="M20 20h60" />
            <path className="kuc-metal" d="M20 20l-8 13M20 20l8 13M80 20l-8 13M80 20l8 13" />
            <path className="kuc-pan" d="M8 33c2 6 22 6 24 0" />
            <path className="kuc-pan" d="M68 33c2 6 22 6 24 0" />
          </g>
          <circle className="kuc-pivot" cx="50" cy="20" r="3" />
        </svg>

        <div aria-live="polite" className="kuc-results">
          {result ? (
            <>
              <p className="kuc-equation">
                <strong>{formatGrams(result.grams)}</strong> · {formatCups(result.cups)} · {formatSpoons(result.spoons)}
              </p>
              <p className="kuc-for">of {ingredient.name.toLowerCase()}</p>
              <p className="kuc-rounding">Rounded to 1 g, 0.25 cup or 0.5 spoon.</p>
            </>
          ) : (
            <p className="kuc-equation">Enter an amount to convert.</p>
          )}
        </div>
      </div>
      </div>
    </section>
  );
}
