"use client";

import type { ReactNode } from "react";
import StayPicker, { type Night } from "./component";

function Stage({ width, children }: { width: number; children: ReactNode }) {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper">
      <div style={{ width: `min(100%, ${width}px)` }} className="shrink-0">
        {children}
      </div>
    </div>
  );
}

const DAY_MS = 86_400_000;
const dayOf = (y: number, m: number, d: number) => Date.UTC(y, m, d) / DAY_MS;

const getNight = (iso: string): Night => {
  const day = dayOf(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
  const weekday = new Date(day * DAY_MS).getUTCDay();
  const weekend = weekday === 5 || weekday === 6;
  return { price: 210 + (weekend ? 30 : 0) + (day % 4) * 10, blocked: day % 11 === 0 };
};

const first = dayOf(2027, 1, 1);

export default function Demo() {
  return (
    <Stage width={560}>
      <style>{`
        @container (max-width: 320px) {
          .stay-compact { padding: 8px !important; }
          .stay-compact > div:first-child > div > div > div:first-child,
          .stay-compact > div:first-child > div > div > div:nth-child(4) { display: none !important; }
          .stay-compact > div:first-child > div > div > div:nth-child(2) { margin-top: 4px !important; }
          .stay-compact > div:first-child > div > div > div:nth-child(3) { margin-top: 2px !important; }
          .stay-compact .touch-none { height: 104px !important; }
          .stay-compact .size-11 { width: 32px !important; height: 32px !important; }
          .stay-compact .h-11 { height: 32px !important; }
          .stay-compact [class*="text-[10px]"] { font-size: 11px !important; }
          .stay-compact > div:last-child { margin-top: 8px !important; padding-top: 8px !important; }
          ${Array.from({ length: 14 }, (_, i) => `.stay-compact [data-day="${first + 14 + i}"]`).join(', ')} { display: none !important; }
        }
      `}</style>
      <StayPicker className="stay-compact max-w-none [&>div:first-child]:box-content" month="2027-02" getNight={getNight} minNights={2} currency="USD" />
    </Stage>
  );
}
