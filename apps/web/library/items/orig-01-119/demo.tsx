"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import PizzaSizeRings, { type PizzaSize } from "./component";

const sizes: PizzaSize[] = [
  { id: "small", name: "Small", diameterCm: 24, slices: 6, feeds: "1–2 people", serves: 2, price: 11 },
  { id: "medium", name: "Medium", diameterCm: 30, slices: 8, feeds: "2–3 people", serves: 3, price: 15 },
  { id: "large", name: "Large", diameterCm: 36, slices: 10, feeds: "3–4 people", serves: 4, price: 19 },
];

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useIsomorphicLayoutEffect(() => {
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
  const [selected, setSelected] = useState("small");

  const stopAutoDemo = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => {
      setSelected("large");
      timerRef.current = null;
    }, 560);
    return stopAutoDemo;
  }, [reduced, stopAutoDemo]);

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden bg-paper text-ink"
      onKeyDown={stopAutoDemo}
      onPointerDown={stopAutoDemo}
    >
      <div className="box-border h-full w-full p-[2%] pb-[20%]">
        {reduced !== null && (
          <PizzaSizeRings
            selectedId={selected}
            onSelectedIdChange={setSelected}
            plateCm={26}
            reducedMotion={reduced}
            sizes={sizes}
          />
        )}
      </div>
    </div>
  );
}
