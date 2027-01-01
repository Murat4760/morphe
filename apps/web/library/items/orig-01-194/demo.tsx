"use client";

import { useEffect, useRef, useState } from "react";
import SpiceJarShelf, { type SpiceJarItem } from "./component";

const spices: SpiceJarItem[] = [
  { id: "cumin", label: "Cumin", color: "#8b5d35", dishes: ["lamb kofta", "carrot soup"] },
  { id: "coriander", label: "Coriander", color: "#9a8550", dishes: ["rice pilaf", "green salad"] },
  { id: "paprika", label: "Paprika", color: "#8f3f32", dishes: ["chicken tray bake", "bean stew"] },
  { id: "pepper", label: "Pepper", color: "#2f3435", dishes: ["mushrooms", "cured beef"] },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interactedRef = useRef(false);
  const [activeId, setActiveId] = useState("cumin");

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches && !rootRef.current?.closest("[data-preview-item]")) return undefined;
    const sequence: Array<[string, number]> = [
      ["paprika", 650],
      ["coriander", 1750],
      ["pepper", 2850],
      ["cumin", 3950],
      ["paprika", 5050],
      ["coriander", 6150],
      ["pepper", 7250],
      ["cumin", 8350],
    ];
    const timers = sequence.map(([id, delay]) => window.setTimeout(() => {
      if (!interactedRef.current) setActiveId(id);
    }, delay));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden bg-paper p-[1.5%] pb-[max(58px,19%)] text-ink">
      <SpiceJarShelf
        spices={spices}
        value={activeId}
        onValueChange={(id) => {
          interactedRef.current = true;
          setActiveId(id);
        }}
      />
    </div>
  );
}
