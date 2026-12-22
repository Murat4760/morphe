"use client";

import { useEffect, useRef, type ReactNode } from "react";
import LocationPicker from "./component";

function Stage({ width, children }: { width: number; children: ReactNode }) {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper">
      <div style={{ width: `min(100%, ${width}px)` }} className="shrink-0">
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  const wrap = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce && !document.querySelector("[data-preview-item]")) return;
    let alive = true;
    let phase = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (!alive) return;
      const root = wrap.current;
      if (root && !hovered.current) {
        if (phase === 0) {
          const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>("button"));
          buttons.find((button) => button.textContent?.trim() === "Confirm pickup")?.click();
        } else {
          root.querySelector<HTMLButtonElement>('button[aria-label="Back to my location"]')?.click();
        }
        phase = (phase + 1) % 2;
      }
      timer = setTimeout(tick, 2100);
    };
    timer = setTimeout(tick, 700);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <Stage width={560}>
      <style>{`
        @container (max-width: 320px) {
          .location-compact { padding: 4px !important; }
          .location-compact .h-72 { height: 104px !important; }
          .location-compact > div:nth-child(2) { gap: 8px !important; padding: 8px 8px 2px !important; }
          .location-compact > div:nth-child(2) > div { height: 32px !important; }
          .location-compact > div:nth-child(3) { padding: 2px !important; }
          .location-compact > div:nth-child(3) > button { height: 40px !important; }
        }
      `}</style>
      <div
        ref={wrap}
        onPointerEnter={() => (hovered.current = true)}
        onPointerLeave={() => (hovered.current = false)}
      >
        <LocationPicker className="location-compact max-w-none [&_.h-72]:h-[180px]" />
      </div>
    </Stage>
  );
}
