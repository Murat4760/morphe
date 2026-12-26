"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import WhatAPriceCovers, { type PriceShare } from "./component";

const shares: PriceShare[] = [
  { id: "ingredients", label: "Ingredients", amountCents: 520, detail: "Fish, lemon, tomatoes, herbs and bread bought in small batches." },
  { id: "kitchen", label: "Kitchen", amountCents: 310, detail: "The cooks who prepare, bake and plate the dish." },
  { id: "service", label: "Service", amountCents: 280, detail: "The team taking orders, serving tables and clearing plates." },
  { id: "rent", label: "Rent", amountCents: 160, detail: "A share of the room, energy, equipment and cleaning." },
  { id: "tax", label: "Tax", amountCents: 180, detail: "Sales tax included in the menu price." },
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
  const [selected, setSelected] = useState("ingredients");

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!interacted.current) setSelected("service");
    }, 680);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const stopDemo = () => {
    interacted.current = true;
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full"
      style={{ boxSizing: "border-box", paddingBottom: "18%" }}
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <WhatAPriceCovers
        dishName="Baked fish with lemon"
        shares={shares}
        selectedId={selected}
        onSelect={(id) => {
          interacted.current = true;
          setSelected(id);
        }}
      />
    </div>
  );
}
