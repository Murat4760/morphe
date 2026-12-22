"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AnimatedCircularProgressBar } from "./component";

const stageWidth = 560;
const stageHeight = 308;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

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
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (reduced === null) return undefined;
    const timer = window.setTimeout(() => setValue(70), reduced ? 0 : 120);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          [data-preview-item] .stamp-ring-demo svg circle {
            transition-property: stroke-dasharray, transform !important;
            transition-duration: 1s !important;
            transition-timing-function: ease !important;
            transition-delay: 0s !important;
          }
        `}</style>
        <div className="flex h-full items-center justify-center">
          <div className="flex w-[512px] items-center gap-[34px]">
            <div className="w-[286px]">
              <p className="font-mono text-[18px] font-semibold uppercase tracking-[0.04em] text-steel">Loyalty card</p>
              <p className="display mt-[10px] text-[38px] leading-none">Lunch stamps</p>
              <p className="mt-[14px] text-[23px] leading-[1.2]">70% collected. Free soup at 100%.</p>
            </div>
            {reduced !== null && (
              <AnimatedCircularProgressBar
                className="stamp-ring-demo size-[190px] shrink-0 text-[44px]"
                gaugePrimaryColor="#f2c200"
                gaugeSecondaryColor="#c9cec8"
                label="Loyalty stamps collected"
                max={100}
                min={0}
                value={value}
              />
            )}
          </div>
        </div>
      </Stage>
    </div>
  );
}
