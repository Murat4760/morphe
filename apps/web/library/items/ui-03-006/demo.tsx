"use client";

import { useEffect, useRef, type ReactNode } from "react";
import SlotPicker, { type SlotDay } from "./component";

function Stage({ width, children }: { width: number; children: ReactNode }) {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper">
      <div style={{ width: `min(100%, ${width}px)` }} className="shrink-0">
        {children}
      </div>
    </div>
  );
}

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

const days: SlotDay[] = [
  { date: "2026-12-18", open: [h(18), h(19)], busy: [[h(18), h(18, 30)]] },
  { date: "2026-12-19", open: [h(18), h(19)], busy: [[h(18, 30), h(19)]] },
  { date: "2026-12-20", open: [h(18), h(19)], busy: [[h(18), h(18, 30)], [h(18, 30), h(19)]] },
  { date: "2026-12-21", open: [h(18), h(19)], busy: [[h(18), h(18, 15)], [h(18, 45), h(19)]] },
  { date: "2026-12-22", open: [h(18), h(19)], busy: [[h(18, 30), h(19)]] },
];

export default function Demo() {
  const wrap = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce && !document.querySelector("[data-preview-item]")) return;
    let alive = true;
    let phase = 0;
    let timer: ReturnType<typeof setTimeout>;
    const delays = [700, 2900, 2800, 1500];
    const tick = () => {
      if (!alive) return;
      const root = wrap.current;
      if (root && !hovered.current) {
        if (phase === 0) {
          root.querySelector<HTMLButtonElement>('button[aria-label*="no time picked"]')?.click();
        } else if (phase === 1) {
          const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>("button"));
          buttons.find((button) => button.textContent?.trim() === "Confirm")?.click();
        } else if (phase === 2) {
          const dayButtons = Array.from(root.querySelectorAll<HTMLButtonElement>("button[aria-pressed]")).slice(2);
          dayButtons[0]?.click();
        }
      }
      phase = (phase + 1) % delays.length;
      timer = setTimeout(tick, delays[phase]);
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
          .slot-compact { padding: 8px !important; }
          .slot-compact > div:first-child,
          .slot-compact > p { display: none !important; }
          .slot-compact > div:nth-child(2) { margin-top: 0 !important; }
          .slot-compact > div:nth-child(3),
          .slot-compact > div:nth-child(4),
          .slot-compact > div:nth-child(6) { margin-top: 8px !important; }
          .slot-compact > div:nth-child(6) { padding-top: 8px !important; }
          .slot-compact [class*="text-[10px]"] { font-size: 11px !important; }
        }
      `}</style>
      <div
        ref={wrap}
        onPointerEnter={() => (hovered.current = true)}
        onPointerLeave={() => (hovered.current = false)}
      >
        <SlotPicker
          className="slot-compact max-w-none"
          host={{ name: "Mara Lin", title: "Chef's table", city: "Portland", offset: 0 }}
          days={days}
          durations={[30, 45]}
          timezone="Pacific Time, Portland"
        />
      </div>
    </Stage>
  );
}
