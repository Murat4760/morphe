"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import SkewImage from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [cycleActive, setCycleActive] = useState(true);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timer = window.setInterval(() => {
      setCycleActive((active) => !active);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [reducedFrame]);

  const active = reducedFrame === false && cycleActive;

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-1/2 top-[3cqw] -translate-x-1/2">
        <div className="relative">
          <SkewImage
            active={active}
            alt="Black tea beside the front window"
            width={1200}
            height={900}
            src="/library/samples/05.webp"
            wrapperClassName="h-[50cqw] w-[40cqw]"
          />
          <div className="pointer-events-none absolute left-[3cqw] top-[3cqw] rounded-[1.4cqw] bg-white/88 px-[2.2cqw] py-[1.2cqw] shadow-sm">
            <p className="display text-[5cqw] leading-none">Tea at the window</p>
            <p className="mt-[1cqw] text-[3.4cqw] leading-none text-steel">Served until 6 pm</p>
          </div>
        </div>
      </div>
    </div>
  );
}
