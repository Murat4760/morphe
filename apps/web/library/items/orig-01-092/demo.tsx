"use client";

import { useEffect, useRef, useState } from "react";
import LeaveOutIngredients, { type IngredientToken } from "./component";

const tokens: IngredientToken[] = [
  { text: "Charred chicken with " },
  { id: "yoghurt", text: "garlic yoghurt", removable: true },
  { text: ", " },
  { id: "onion", text: "pickled onion", removable: true },
  { text: ", soft herbs and " },
  { id: "chilli", text: "chilli butter", removable: true },
  { text: " on warm flatbread." },
];

function useReducedMotionPreference(rootRef: React.RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = () => {
      const inPreview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      setReduced(media.matches && !inPreview);
    };
    measure();
    media.addEventListener("change", measure);
    return () => media.removeEventListener("change", measure);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPreference(rootRef);
  const [excluded, setExcluded] = useState<string[]>([]);
  const touchedRef = useRef(false);


  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!touchedRef.current) setExcluded(["onion"]);
      }, 320),
      window.setTimeout(() => {
        if (!touchedRef.current) setExcluded(["onion", "chilli"]);
      }, 860),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden bg-paper p-2 pb-[20%] text-ink"
      onPointerDown={() => {
        touchedRef.current = true;
      }}
      onKeyDown={() => {
        touchedRef.current = true;
      }}
    >
      <LeaveOutIngredients
        tokens={tokens}
        dishName="Charred chicken"
        price="£18"
        excludedIds={excluded}
        onExcludedChange={setExcluded}
      />
    </div>
  );
}
