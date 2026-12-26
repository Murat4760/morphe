"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import KitchenUnitConverter, { type KitchenConversion } from "./component";

const initialConversion: KitchenConversion = {
  ingredientId: "flour",
  amount: "240",
  unit: "grams",
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const interruptedRef = useRef(false);
  const [conversion, setConversion] = useState(initialConversion);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!interruptedRef.current) setConversion({ ingredientId: "flour", amount: "2", unit: "cups" });
      }, 900),
      window.setTimeout(() => {
        if (!interruptedRef.current) setConversion({ ingredientId: "honey", amount: "3", unit: "spoons" });
      }, 3900),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [reduced]);

  const interrupt = () => {
    interruptedRef.current = true;
  };

  return (
    <div
      className="h-full w-full overflow-hidden bg-paper pb-[max(58px,18%)] text-ink"
      onKeyDownCapture={interrupt}
      onPointerDownCapture={interrupt}
      ref={rootRef}
    >
      <KitchenUnitConverter
        onChange={(next) => {
          interruptedRef.current = true;
          setConversion(next);
        }}
        value={conversion}
      />
    </div>
  );
}
