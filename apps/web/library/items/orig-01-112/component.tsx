"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import "./recipe-amounts-scaler.css";

export type RoundingRule = {
  step: number;
  fractions?: boolean;
};

export type RecipePart =
  | { type: "text"; id: string; text: string }
  | { type: "amount"; id: string; amount: number; unit: string };

type RecipeAmountsScalerProps = {
  parts: RecipePart[];
  baseServings: number;
  servings?: number;
  defaultServings?: number;
  minServings?: number;
  maxServings?: number;
  rounding?: Record<string, RoundingRule>;
  title?: string;
  locale?: string;
  onServingsChange?: (servings: number) => void;
  className?: string;
};

const DEFAULT_ROUNDING: Record<string, RoundingRule> = {
  g: { step: 5 },
  ml: { step: 5 },
  tsp: { step: 0.25, fractions: true },
  tbsp: { step: 0.5, fractions: true },
  piece: { step: 0.5, fractions: true },
};

const FRACTIONS: Array<[number, string]> = [
  [1 / 8, "⅛"],
  [1 / 4, "¼"],
  [1 / 3, "⅓"],
  [1 / 2, "½"],
  [2 / 3, "⅔"],
  [3 / 4, "¾"],
];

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

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function decimalText(value: number, locale: string) {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);
}

function fractionText(value: number, locale: string) {
  const whole = Math.floor(value);
  const fraction = value - whole;
  const found = FRACTIONS.find(([amount]) => Math.abs(amount - fraction) < 0.02);
  if (!found) return decimalText(value, locale);
  if (whole === 0) return found[1];
  return `${whole}${found[1]}`;
}

function formatAmount(amount: number, unit: string, scale: number, rule: RoundingRule | undefined, locale: string) {
  const rounding = rule ?? { step: 1, fractions: false };
  const step = rounding.step > 0 ? rounding.step : 1;
  const scaled = Math.max(0, amount * scale);
  const rounded = Math.round(scaled / step) * step;
  const clean = Number(rounded.toFixed(4));
  const number = rounding.fractions ? fractionText(clean, locale) : decimalText(clean, locale);
  return `${number} ${unit}`;
}

function RollingAmount({ text }: { text: string }) {
  return (
    <span className="ras-amount-shell">
      <span className="ras-amount" key={text}>
        {text}
      </span>
    </span>
  );
}

export default function RecipeAmountsScaler({
  parts,
  baseServings,
  servings,
  defaultServings,
  minServings = 1,
  maxServings = 12,
  rounding = DEFAULT_ROUNDING,
  title = "Recipe amounts",
  locale = "en-GB",
  onServingsChange,
  className = "",
}: RecipeAmountsScalerProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePreviewReducedMotion(rootRef);
  const controlled = typeof servings === "number";
  const base = Math.max(1, Math.round(baseServings));
  const initial = clamp(Math.round(defaultServings ?? servings ?? base), minServings, maxServings);
  const [internalServings, setInternalServings] = useState(initial);
  const activeServings = clamp(Math.round(controlled ? servings : internalServings), minServings, maxServings);
  const scale = activeServings / base;

  const chooseServings = (next: number) => {
    const value = clamp(Math.round(next), minServings, maxServings);
    if (!controlled) setInternalServings(value);
    onServingsChange?.(value);
  };

  return (
    <section
      ref={rootRef}
      className={`ras ${className}`.trim()}
      data-motion={reduced === false ? "full" : "reduced"}
      aria-label={title}
    >
      <div className="ras-card">
        <header className="ras-head">
          <div className="ras-heading">
            <p>Scale</p>
            <h2>{title}</h2>
          </div>
          <div className="ras-stepper" aria-label="Servings">
            <button
              type="button"
              className="ras-step"
              aria-label="Serve one fewer"
              disabled={activeServings <= minServings}
              onClick={() => chooseServings(activeServings - 1)}
            >
              −
            </button>
            <output className="ras-servings" role="status" aria-live="polite">
              {activeServings} servings
            </output>
            <button
              type="button"
              className="ras-step"
              aria-label="Serve one more"
              disabled={activeServings >= maxServings}
              onClick={() => chooseServings(activeServings + 1)}
            >
              +
            </button>
          </div>
        </header>

        <p className="ras-recipe">
          {parts.map((part) => {
            if (part.type === "text") return <span key={part.id}>{part.text}</span>;
            const rule = rounding[part.unit];
            const text = formatAmount(part.amount, part.unit, scale, rule, locale);
            return (
              <span className="ras-ingredient" key={part.id}>
                <RollingAmount text={text} />
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}
