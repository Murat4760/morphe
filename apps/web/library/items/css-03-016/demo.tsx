"use client";

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react";
import CupFillGauge from "./component";

const stageWidth = 640;
const stageHeight = 352;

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

export default function Demo() {
  const reactId = useId();
  const pctId = `cup-fill-pct-${reactId.replace(/[^A-Za-z0-9_-]/g, "")}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (reduced === null) return undefined;
    if (reduced) return undefined;
    const timer = window.setTimeout(() => setValue(68), 850);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  if (reduced === null) return <div ref={rootRef} className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <section
          className="grid h-full grid-cols-[150px_minmax(0,1fr)] items-center gap-8 px-10 py-7"
          aria-labelledby="cup-fill-heading"
        >
          <div className="flex flex-col items-center gap-3">
            <CupFillGauge
              value={reduced ? 68 : value}
              labelId={pctId}
              ariaLabel="Jar filled to 68% of the lunch batch level."
              className="w-[110px]"
            />
            <p className="m-0 text-center text-[18px] font-semibold leading-none">
              <span id={pctId} className="lf-pct">0%</span>
              <span className="sr-only"> filled</span>
            </p>
          </div>
          <div className="min-w-0">
            <p className="m-0 text-[13px] font-bold uppercase tracking-[0.08em] text-steel">
              Kitchen prep
            </p>
            <h1 id="cup-fill-heading" className="m-0 mt-2 max-w-[12ch] font-display text-[34px] font-semibold leading-[1.05] tracking-[-0.02em]">
              Batch brew for lunch
            </h1>
            <p className="m-0 mt-3 max-w-[30ch] text-[17px] leading-[1.35] text-steel">
              34 of 50 litres ready. Target fill is 68% before the first seating at 12:00.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-[14px] font-semibold leading-none">
              <span className="rounded-full border border-rail bg-white px-3 py-2">Cold brew</span>
              <span className="rounded-full border border-rail bg-white px-3 py-2">Ready 11:30</span>
              <span className="rounded-full bg-plate px-3 py-2 text-ink">On prep rail</span>
            </div>
            <p className="m-0 mt-4 text-[14px] text-steel" role="status">
              Next check at 10:45. Call the kitchen on 000 000 0000.
            </p>
          </div>
        </section>
      </Stage>
    </div>
  );
}
