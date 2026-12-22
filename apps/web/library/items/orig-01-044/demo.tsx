"use client";

import { useEffect, useRef, useState } from "react";
import GlassBottleToggle, { type PriceUnit, type ToggleDrink } from "./component";

const drinks: ToggleDrink[] = [
  { name: "House red", note: "plum, pepper", glassPrice: 8.5, bottlePrice: 42 },
  { name: "Orchard white", note: "apple, citrus", glassPrice: 7.5, bottlePrice: 38 },
  { name: "Reserve red", note: "dark fruit, bottle only", glassPrice: null, bottlePrice: 56 },
];

function usePreviewMotion() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return { rootRef, allowed };
}

export default function Demo() {
  const { rootRef, allowed } = usePreviewMotion();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [unit, setUnit] = useState<PriceUnit>("glass");

  useEffect(() => {
    if (allowed !== true) return undefined;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setUnit("bottle");
    }, 2200);
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [allowed]);

  const stopAutomaticDemo = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden"
      onKeyDownCapture={stopAutomaticDemo}
      onPointerDownCapture={stopAutomaticDemo}
    >
      <GlassBottleToggle drinks={drinks} unit={unit} onUnitChange={setUnit} />
    </div>
  );
}
