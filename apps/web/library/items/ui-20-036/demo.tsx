"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import RetroWindowNotice from "./component";

const stageWidth = 280;
const stageHeight = 210;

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
      <div className="flex h-full w-full items-start justify-center px-4 pt-3">
        <RetroWindowNotice
          eyebrow="Kitchen note"
          title="Oven break"
          message="Dinner starts at 17:30."
        />
      </div>
    </Stage>
  );
}
