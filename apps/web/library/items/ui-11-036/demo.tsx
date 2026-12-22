"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Iphone } from "./component";

const stageWidth = 560;
const stageHeight = 420;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = outer.current;
    if (!element) return undefined;
    const update = () => setScale(Math.max(0.1, element.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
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
      <div className="absolute left-[22px] top-[10px] flex h-[292px] w-[516px] items-center">
        <div className="w-[142px] shrink-0">
          <Iphone src="/library/samples/06.webp" alt="Dining room at night" />
        </div>
        <div className="ml-[34px] min-w-0 flex-1">
          <h2 className="display max-w-[11ch] text-[44px] leading-none">Tonight in one hand</h2>
          <p className="mt-[14px] max-w-[24ch] text-[25px] leading-tight text-steel">
            Menu, hours and booking for guests already on their way.
          </p>
          <p className="mt-[14px] text-[23px] font-semibold leading-tight">
            12:00–22:00 · 000 000 0000
          </p>
        </div>
      </div>
    </Stage>
  );
}
