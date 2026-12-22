"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LabeledProgressIndicator } from "./component";

const stageWidth = 560;
const stageHeight = 308;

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

const labels = ["Checking tables", "Holding seats", "Confirming"];

export default function Demo() {
  return (
    <Stage>
      <div className="flex h-[308px] items-center justify-center bg-paper">
        <section className="shelf w-[500px] p-[22px]">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="font-mono text-[16px] font-semibold uppercase leading-none tracking-[0.05em] text-steel">Table hold</p>
              <h1 className="display mt-[8px] text-[34px] leading-none">Booking for two</h1>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[24px] font-semibold leading-none">19:00</p>
              <p className="mt-[5px] text-[16px] leading-none text-steel">Tonight</p>
            </div>
          </div>
          <div className="mt-[18px]">
            <LabeledProgressIndicator labels={labels} progress="72%" intervalMs={2200} />
          </div>
          <p className="mt-[16px] text-[18px] leading-snug text-steel">We hold tables for 10 minutes.</p>
        </section>
      </div>
    </Stage>
  );
}
