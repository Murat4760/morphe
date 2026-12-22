"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { StripeBgGuides } from "./component";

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

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <div className="relative h-full w-full overflow-hidden bg-paper">
          {reducedFrame !== null ? (
            <StripeBgGuides
              key={reducedFrame ? "reduced" : "moving"}
              animated={!reducedFrame}
              animationDelay={-0.9}
              animationDuration={5}
              columnCount={5}
              contained
              direction="top-to-bottom"
              easing="easeInOut"
              glowColor="var(--color-plate)"
              glowOpacity={0.9}
              glowSize="120px"
              randomize={false}
              solidLines={[1, 3]}
            />
          ) : null}
          <div className="absolute inset-0 z-10 flex items-center justify-end px-5">
            <div className="shelf w-[380px] p-[18px] text-center">
              <h2 className="display text-[34px] leading-[1.02] text-ink text-balance">
                Seasonal menu, private dining, warm bread.
              </h2>
              <p className="mt-[10px] text-[18px] leading-[1.3] text-steel">
                Lunch Tuesday to Friday, dinner until 10 pm, and loaves from the oven at noon.
              </p>
            </div>
          </div>
        </div>
      </Stage>
    </div>
  );
}
