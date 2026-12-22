"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { FrequencySelector, type FrequencyData } from "./component";

const stageWidth = 500;
const stageHeight = 240;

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
      <div className="mx-auto pt-3" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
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
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [value, setValue] = useState<FrequencyData>({ type: "Weekly", subValue: "Fri" });

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      rootRef.current?.querySelector<HTMLButtonElement>(".frequency-stage button")?.click();
    }, 350);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <div className="frequency-stage px-3">
          <p className="mb-2 text-center text-[17px] font-semibold leading-tight">Bread subscription</p>
          <FrequencySelector value={value} onChange={setValue} />
        </div>
      </Stage>
    </div>
  );
}
