"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import CakeInscriptionPreview, { type CakeSize } from "./component";

const sizes: CakeSize[] = [
  { id: "small", label: "15 cm", characters: 24, price: "£28", serves: "Serves 8" },
  { id: "medium", label: "20 cm", characters: 36, price: "£42", serves: "Serves 14" },
  { id: "large", label: "25 cm", characters: 48, price: "£58", serves: "Serves 22" },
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
  const [size, setSize] = useState("medium");
  const [message, setMessage] = useState("Congratulations");

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => setSize("small"), 1000);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [reduced]);

  const stopDemo = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2%] text-ink"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <div className="shelf w-[94cqw] p-[2cqw] text-[3.35cqw]">
        <CakeInscriptionPreview
          sizes={sizes}
          selectedSize={size}
          onSelectedSizeChange={setSize}
          message={message}
          onMessageChange={setMessage}
          pickupHours="Pickup 12:00–20:00"
          allergens="Contains milk, egg and wheat"
          phone="020 7946 0018"
        />
      </div>
    </div>
  );
}
