"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import FlavourWheel, { type FlavourFamily } from "./component";

const families: FlavourFamily[] = [
  { id: "citrus", label: "Citrus", notes: ["lemon", "yuzu", "lime"], drinks: ["Citrus spritz", "Lemon verbena soda"] },
  { id: "herbal", label: "Herbal", notes: ["mint", "basil", "sage"], drinks: ["Garden herb cooler", "Sage tonic"] },
  { id: "floral", label: "Floral", notes: ["rose", "lilac", "iris"], drinks: ["Blossom iced tea", "Chamomile fizz"] },
  { id: "spice", label: "Spice", notes: ["clove", "anise", "pepper"], drinks: ["Spiced plum soda", "Toasted rice tea"] },
  { id: "berry", label: "Berry", notes: ["cherry", "plum", "currant"], drinks: ["Berry shrub", "Cherry leaf tea"] },
];

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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
  const reduced = usePreviewReducedMotion(rootRef);
  const [selected, setSelected] = useState("citrus");

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!interacted.current) setSelected("floral");
    }, 650);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "19%" }}>
      <FlavourWheel
        families={families}
        selectedFamily={selected}
        onSelect={(id) => {
          interacted.current = true;
          setSelected(id);
        }}
      />
    </div>
  );
}
