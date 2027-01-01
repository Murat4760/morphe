"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import DinnerIdeaReels, { type DinnerReel } from "./component";

const reels: DinnerReel[] = [
  { label: "Starter", values: ["Soup", "Greens", "Leeks", "Bread", "Beans", "Fishcake", "Tomato", "Herbs"] },
  { label: "Main", values: ["Sea bass", "Lamb", "Bean stew", "Chicken", "Rice", "Leeks", "Beef", "Fish"] },
  { label: "Dessert", values: ["Fig tart", "Pudding", "Lemon cake", "Apple", "Chocolate", "Pear", "Yoghurt", "Ices"] },
];

const results = [
  ["Greens", "Sea bass", "Fig tart"],
  ["Soup", "Bean stew", "Pear"],
  ["Leeks", "Chicken", "Lemon cake"],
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
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [spinSignal, setSpinSignal] = useState(0);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timersRef.current = [
      window.setTimeout(() => setSpinSignal(1), 350),
      window.setTimeout(() => setSpinSignal(2), 4300),
    ];
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      {reduced !== null && (
        <DinnerIdeaReels
          reels={reels}
          results={results}
          spinSignal={spinSignal}
          reducedMotion={reduced}
        />
      )}
    </div>
  );
}
