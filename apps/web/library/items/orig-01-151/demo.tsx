"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import CoffeeDrinkLayers, { type CoffeeDrink } from "./component";

const drinks: CoffeeDrink[] = [
  {
    id: "espresso",
    label: "Espresso",
    note: "A short double shot with a dense crema.",
    parts: { espresso: 60 },
  },
  {
    id: "americano",
    label: "Americano",
    note: "Hot water lifts the shot without milk.",
    parts: { water: 120, espresso: 50 },
  },
  {
    id: "flat-white",
    label: "Flat white",
    note: "Steamed milk, thin foam and a double shot.",
    parts: { espresso: 40, milk: 120, foam: 20 },
  },
  {
    id: "latte",
    label: "Latte",
    note: "The mildest cup, with a deep foam cap.",
    parts: { espresso: 30, milk: 150, foam: 40 },
  },
];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [selected, setSelected] = useState("espresso");

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => setSelected("flat-white"), 650);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [reduced]);

  const stopDemo = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  const choose = (id: string) => {
    stopDemo();
    setSelected(id);
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden pb-[19%]"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <CoffeeDrinkLayers
        drinks={drinks}
        capacityMl={240}
        selectedId={selected}
        onSelectedIdChange={choose}
      />
    </div>
  );
}
