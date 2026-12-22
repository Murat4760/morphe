"use client";

import { useEffect, useRef, useState } from "react";
import { Particles } from "./component";

const stillSpecks = [
  { left: "12%", top: "22%", size: 1.8, opacity: 0.55 },
  { left: "22%", top: "58%", size: 1.2, opacity: 0.35 },
  { left: "34%", top: "30%", size: 2.2, opacity: 0.5 },
  { left: "47%", top: "72%", size: 1.4, opacity: 0.4 },
  { left: "58%", top: "24%", size: 1.6, opacity: 0.55 },
  { left: "68%", top: "54%", size: 2.4, opacity: 0.45 },
  { left: "79%", top: "30%", size: 1.3, opacity: 0.4 },
  { left: "88%", top: "66%", size: 1.9, opacity: 0.5 },
] as const;

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    // Particle size is in pixels, so follow the card width instead of the window.
    const observer = new ResizeObserver(([entry]) => setScale(Math.round(entry.contentRect.width / 28) / 10));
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
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-ink text-paper">
      {/* Particles has no pause prop, so reduced motion uses a static field of specks. */}
      {scale !== null && still === true && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {stillSpecks.map((speck) => (
            <span
              key={`${speck.left}-${speck.top}`}
              className="absolute rounded-full"
              style={{
                backgroundColor: "#f2c200",
                height: `${speck.size * scale}px`,
                left: speck.left,
                opacity: speck.opacity,
                top: speck.top,
                width: `${speck.size * scale}px`,
              }}
            />
          ))}
        </div>
      )}
      {scale !== null && still === false && (
        <Particles
          key={scale}
          className="absolute inset-0"
          quantity={110}
          size={scale}
          color="#f2c200"
          vy={-0.15 * scale}
          ease={60}
        />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex h-[55cqw] items-center justify-center p-[5cqw]">
        <div className="text-center">
          <p className="display text-[7.5cqw]">Open fire</p>
        </div>
      </div>
    </div>
  );
}
