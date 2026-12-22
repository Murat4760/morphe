"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import RequestCharacterBudget from "./component";

const stageWidth = 420;
const stageHeight = 231;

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
      <style>{`
        .request-budget-demo label { font-size: 17px; line-height: 1.15; }
        .request-budget-demo textarea { min-height: 92px; margin-top: 8px; padding: 10px 12px; font-size: 18px; line-height: 1.25; }
        .request-budget-demo textarea + p { margin-top: 7px; font-size: 15px; line-height: 1.1; }
      `}</style>
      <div className="flex h-full items-center justify-center px-5">
        <div className="w-full max-w-[354px] rounded-lg border border-rail bg-white p-4 shadow-none">
          <RequestCharacterBudget
            className="request-budget-demo"
            initialValue="Two guests near the window. One nut allergy."
            label="Anything we should know?"
            maxLength={180}
            name="booking-note"
            rows={3}
          />
        </div>
      </div>
    </Stage>
  );
}
