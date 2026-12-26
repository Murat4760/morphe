"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import RecipeAmountsScaler, { type RecipePart, type RoundingRule } from "./component";

const parts: RecipePart[] = [
  { type: "text", id: "start", text: "For the flatbread, use " },
  { type: "amount", id: "flour", amount: 250, unit: "g" },
  { type: "text", id: "flour-text", text: " flour, " },
  { type: "amount", id: "water", amount: 150, unit: "ml" },
  { type: "text", id: "water-text", text: " water, " },
  { type: "amount", id: "yeast", amount: 0.5, unit: "tsp" },
  { type: "text", id: "yeast-text", text: " yeast, " },
  { type: "amount", id: "salt", amount: 0.5, unit: "tsp" },
  { type: "text", id: "salt-text", text: " salt and " },
  { type: "amount", id: "oil", amount: 1, unit: "tbsp" },
  { type: "text", id: "oil-text", text: " olive oil." },
];

const rounding: Record<string, RoundingRule> = {
  g: { step: 5 },
  ml: { step: 5 },
  tsp: { step: 0.25, fractions: true },
  tbsp: { step: 0.5, fractions: true },
};

export default function Demo() {
  const [servings, setServings] = useState(2);
  const timerRef = useRef(0);

  const clearAuto = useCallback(() => {
    if (!timerRef.current) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = 0;
  }, []);

  useEffect(() => {
    timerRef.current = window.setTimeout(() => setServings(3), 520);
    return clearAuto;
  }, [clearAuto]);

  return (
    <div className="h-full w-full overflow-hidden pb-[18%]" onPointerDownCapture={clearAuto} onKeyDownCapture={clearAuto}>
      <RecipeAmountsScaler
        parts={parts}
        baseServings={2}
        servings={servings}
        minServings={1}
        maxServings={6}
        rounding={rounding}
        title="Flatbread amounts"
        onServingsChange={setServings}
      />
    </div>
  );
}
