"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import PromoShotList, { type PromoShotFilter } from "./component";

const demoWidth = 280;
const demoHeight = 154;

function DemoStage({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return undefined;
    const update = () => setZoom(outer.clientWidth / demoWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outerRef} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: demoWidth, height: demoHeight, zoom }}>
        {children}
      </div>
    </div>
  );
}

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [filter, setFilter] = useState<PromoShotFilter>("all");

  const stopAutoDemo = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timersRef.current = [
      window.setTimeout(() => setFilter("planned"), 460),
      window.setTimeout(() => setFilter("all"), 1250),
    ];
    return stopAutoDemo;
  }, [reduced, stopAutoDemo]);

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopAutoDemo} onPointerDown={stopAutoDemo}>
      <DemoStage>
        <div className="h-full w-full bg-paper p-[6px]">
          <PromoShotList className="[--psl-font-size:14.5px]" filter={filter} onFilterChange={setFilter} />
        </div>
      </DemoStage>
    </div>
  );
}
