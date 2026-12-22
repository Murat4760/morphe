"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import { DottedMap } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

const markers = [
  { lat: 41.0082, lng: 28.9784, size: 1.2 },
  { lat: 37.3891, lng: -5.9845, size: 1 },
  { lat: 10.8505, lng: 76.2711, size: 1 },
  { lat: -1.2921, lng: 36.8219, size: 1 },
  { lat: -12.0464, lng: -77.0428, size: 1 },
  { lat: 45.4642, lng: 9.19, size: 1 },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full flex-col items-center px-[4cqw] pt-[4cqw]">
        <h2 className="display text-center text-[7cqw]">Our pantry map</h2>
        <div className="mx-auto mt-[2cqw] w-[78cqw]">
          {reducedFrame !== null && (
            <DottedMap
              markers={markers}
              pulse={reducedFrame === false}
              dotRadius={0.32}
              markerColor="#14181a"
              className="text-steel"
              style={{ height: "auto" }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
