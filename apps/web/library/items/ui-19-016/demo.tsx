"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import SeasonalCountdownStrip from "./component";

const stageWidth = 400;
const stageHeight = 270;
const endDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000 + 42 * 60 * 1000);

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    <Stage>
      <div className="h-full bg-paper px-2 pt-2 text-ink">
        <SeasonalCountdownStrip
          actionLabel="Book"
          description="Five courses · ₺480 a seat."
          endDate={endDate}
          title="Winter menu bookings"
        />
        <div className="shelf mx-2 mt-3 px-3 py-1.5">
          <p className="text-[13px] font-semibold leading-tight">Friday 19:00 · open 12:00-23:00</p>
          <p className="mt-0.5 text-[12px] leading-snug text-steel">
            Dairy, gluten and nuts
          </p>
        </div>
      </div>
    </Stage>
  );
}
