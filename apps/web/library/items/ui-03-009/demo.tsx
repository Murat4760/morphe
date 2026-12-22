"use client";

import { useEffect, useRef, type ReactNode } from "react";
import SeatMap from "./component";

function Stage({ width, children }: { width: number; children: ReactNode }) {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper">
      <div style={{ width: `min(100%, ${width}px)` }} className="shrink-0">
        {children}
      </div>
    </div>
  );
}

const tiers = [{ name: "Counter", price: 85, rows: ["A"] }];

export default function Demo() {
  const wrap = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce && !document.querySelector("[data-preview-item]")) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (!alive) return;
      if (!hovered.current) wrap.current?.querySelector<HTMLButtonElement>('[data-seat="A4"]')?.click();
      timer = setTimeout(tick, 2300);
    };
    timer = setTimeout(tick, 2400);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <Stage width={560}>
      <style>{`
        @container (max-width: 320px) {
          .seat-compact { padding: 10px !important; }
          .seat-compact > div:nth-child(2),
          .seat-compact > div:nth-child(4) { display: none !important; }
          .seat-compact > fieldset { margin-top: 8px !important; }
          .seat-compact > div:last-child { margin-top: 8px !important; padding-top: 8px !important; }
          .seat-compact [class*="text-[10px]"],
          .seat-compact [class*="text-[9px]"] { font-size: 11px !important; }
          .seat-compact .min-h-7 { min-height: 24px !important; }
          .seat-compact .h-11 { height: 40px !important; }
          .seat-compact .mt-3 { margin-top: 8px !important; }
        }
      `}</style>
      <div
        ref={wrap}
        onPointerEnter={() => (hovered.current = true)}
        onPointerLeave={() => (hovered.current = false)}
      >
        <SeatMap
          className="seat-compact max-w-none"
          title="Chef's counter"
          subtitle="Friday · 19:30 · Open kitchen"
          tiers={tiers}
          blocks={[4, 4]}
          taken={["A5", "A6"]}
          accessible={["A1", "A8"]}
          defaultSelected={["A2", "A3"]}
          maxSeats={4}
          currency="USD"
        />
      </div>
    </Stage>
  );
}
