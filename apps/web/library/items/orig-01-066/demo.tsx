"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import SafeZoneCropGuides, { type CropRatio } from "./component";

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
  const [crop, setCrop] = useState<CropRatio>("9:16");

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => setCrop("4:5"), 950);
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
      <div className="shelf w-[94cqw] p-[1.5cqw] text-[3.15cqw]">
        <SafeZoneCropGuides
          crop={crop}
          onCropChange={setCrop}
          image={{
            src: "/library/samples/06.webp",
            alt: "Dining room at night",
            width: 1200,
            height: 900,
          }}
        />
      </div>
    </div>
  );
}
