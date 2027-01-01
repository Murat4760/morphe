"use client";

import { useEffect, useRef, useState } from "react";
import TastingFlightBoard, { type FlightGlass } from "./component";

const glasses: FlightGlass[] = [
  { id: "floral", name: "Floral roast", note: "orange peel and honey", strength: "Gentle", price: 4.2 },
  { id: "copper", name: "Copper roast", note: "caramel and red apple", strength: "Balanced", price: 4.6 },
  { id: "dark", name: "Dark roast", note: "cocoa and toasted nut", strength: "Full", price: 4.8 },
  { id: "smoke", name: "Smoke roast", note: "dark sugar and spice", strength: "Bold", price: 5 },
];

function usePreviewMotion() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return { rootRef, allowed };
}

export default function Demo() {
  const { rootRef, allowed } = usePreviewMotion();
  const interacted = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedId, setSelectedId] = useState(glasses[0].id);

  useEffect(() => {
    if (allowed !== true) return undefined;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (!interacted.current) setSelectedId("copper");
    }, 700);
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [allowed]);

  const stopAutomaticDemo = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full"
      style={{ boxSizing: "border-box", paddingBottom: "max(58px, 21%)" }}
      onKeyDownCapture={stopAutomaticDemo}
      onPointerDownCapture={stopAutomaticDemo}
    >
      <TastingFlightBoard
        glasses={glasses}
        selectedId={selectedId}
        currency="GBP"
        locale="en-GB"
        title="Roast tasting flight"
        onSelect={(id) => {
          interacted.current = true;
          setSelectedId(id);
        }}
      />
    </div>
  );
}
