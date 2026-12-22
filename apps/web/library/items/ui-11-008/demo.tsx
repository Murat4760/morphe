"use client";

import { useEffect, useRef, useState } from "react";
import { DotPattern } from "./component";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [unit, setUnit] = useState<number | null>(null);
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    // Dot spacing is in pixels, so follow the card width instead of the window.
    const observer = new ResizeObserver(([entry]) => setUnit(Math.round(entry.contentRect.width / 28) / 10));
    observer.observe(root);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    // In the library preview the poster and its Play button cover reduced motion. A bare frame gets a still.
    const update = () => setStill(media.matches && !root.closest("[data-preview-item]"));
    update();
    media.addEventListener("change", update);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, []);

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      {unit !== null && still !== null && (
        <DotPattern
          key={`${unit}-${still}`}
          glow={!still}
          width={24 * unit}
          height={24 * unit}
          cx={12 * unit}
          cy={12 * unit}
          cr={2.5 * unit}
          className="text-ink"
        />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[55cqw] items-center justify-center p-[5cqw]">
        <div className="shelf px-[5cqw] py-[3.5cqw] text-center">
          <p className="font-mono text-[5cqw] font-semibold uppercase leading-none text-steel">Set lunch</p>
          <p className="display mt-[2cqw] text-[7.5cqw]">Three courses</p>
        </div>
      </div>
    </div>
  );
}
