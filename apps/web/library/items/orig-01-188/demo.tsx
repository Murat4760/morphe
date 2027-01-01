"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import DrinkCompass, { type CompassDrink, type CompassPoint } from "./component";

const drinks: CompassDrink[] = [
  { id: "cucumber-cooler", name: "Cucumber cooler", strength: 16, length: 76 },
  { id: "mint-lemonade", name: "Mint lemonade", strength: 25, length: 58 },
  { id: "black-tea-highball", name: "Black tea highball", strength: 44, length: 68 },
  { id: "plum-soda", name: "Plum soda", strength: 36, length: 41 },
  { id: "cherry-shrub", name: "Cherry shrub", strength: 53, length: 36 },
  { id: "ginger-fizz", name: "Ginger fizz", strength: 62, length: 55 },
  { id: "cocoa-malt", name: "Cocoa malt", strength: 72, length: 74 },
  { id: "espresso-tonic", name: "Espresso tonic", strength: 84, length: 28 },
];

function useFrameReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useFrameReducedMotion(rootRef);
  const userMoved = useRef(false);
  const [point, setPoint] = useState<CompassPoint>({ x: 66, y: 35 });

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!userMoved.current) setPoint({ x: 29, y: 67 });
      }, 520),
      window.setTimeout(() => {
        if (!userMoved.current) setPoint({ x: 55, y: 45 });
      }, 1480),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full bg-paper" style={{ boxSizing: "border-box", paddingBottom: "56px" }}>
      <DrinkCompass
        drinks={drinks}
        point={point}
        onPointChange={(next) => {
          userMoved.current = true;
          setPoint(next);
        }}
      />
    </div>
  );
}
