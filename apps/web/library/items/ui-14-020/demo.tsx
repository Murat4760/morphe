"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import FibonacciLines from "./component";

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
      <div className="flex h-full flex-col justify-end px-[14px] pb-[62px]">
        <FibonacciLines aria-hidden="true" />
        <p className="display mt-[16px] whitespace-nowrap text-[18px] leading-none tracking-[-0.02em]">
          Open Tue-Sun until 22:30
        </p>
      </div>
    </Stage>
  );
}
