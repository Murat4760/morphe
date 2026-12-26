"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import MealDealBuilder, { type MealDealGroup, type MealDealSelection } from "./component";

const groups: MealDealGroup[] = [
  {
    id: "main",
    label: "Main",
    options: [
      { id: "soup", label: "Soup", price: 5.8 },
      { id: "chicken", label: "Chicken", price: 7.2 },
      { id: "pie", label: "Pie", price: 6.4, soldOut: true },
    ],
  },
  {
    id: "side",
    label: "Side",
    options: [
      { id: "greens", label: "Greens", price: 3.4 },
      { id: "fries", label: "Fries", price: 3.2 },
      { id: "beans", label: "Beans", price: 3.1 },
    ],
  },
  {
    id: "drink",
    label: "Drink",
    options: [
      { id: "iced-tea", label: "Iced tea", price: 2.6 },
      { id: "soda", label: "Soda", price: 2.8 },
      { id: "water", label: "Water", price: 2.2 },
    ],
  },
];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [selection, setSelection] = useState<MealDealSelection>({ main: "soup" });

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!interacted.current) setSelection((current) => ({ ...current, side: "greens" }));
      }, 520),
      window.setTimeout(() => {
        if (!interacted.current) setSelection((current) => ({ ...current, drink: "iced-tea" }));
      }, 1040),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  const handleSelectionChange = (next: MealDealSelection) => {
    interacted.current = true;
    setSelection(next);
  };

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "19%" }}>
      <MealDealBuilder
        groups={groups}
        dealPrice={9.5}
        selection={selection}
        onSelectionChange={handleSelectionChange}
      />
    </div>
  );
}
