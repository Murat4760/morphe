"use client";

import { useEffect, useRef, useState } from "react";
import { Ripple } from "./component";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const update = () => setWidth(root.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const mainCircleSize = width ? Math.max(52, Math.round(width * 0.21)) : 134;

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full flex-col items-center px-[5cqw] pt-[3.5cqw]">
        <h2 className="display text-center text-[7cqw] leading-none">12 High Street</h2>
        <p className="mt-[1.5cqw] text-center text-[4.2cqw] font-medium leading-snug text-steel">
          Tuesday to Sunday, 18:00–23:00
        </p>
        <div className="relative mt-[1cqw] h-[20.5cqw] w-full">
          <Ripple mainCircleSize={mainCircleSize} mainCircleOpacity={0.24} numCircles={6} />
          <div className="absolute left-1/2 top-1/2 z-10 flex size-[12cqw] min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ink bg-plate text-ink shadow-[0_0.8cqw_2cqw_rgba(20,24,26,0.18)]">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-[6cqw] min-h-6 min-w-6">
              <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          </div>
        </div>
        <p className="mt-[1.5cqw] text-center font-mono text-[4.1cqw] font-semibold leading-none text-ink">
          000 000 0000
        </p>
      </div>
    </div>
  );
}
