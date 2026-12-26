"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import ServiceDurationBuilder, {
  type DurationService,
  type FreeGap,
  type ServiceDurationBuilderHandle,
} from "./component";

const services: DurationService[] = [
  { id: "cut", name: "Cut", minutes: 45, price: 28 },
  { id: "beard", name: "Beard", minutes: 20, price: 12 },
  { id: "wash", name: "Wash", minutes: 15, price: 8 },
];

const gaps: FreeGap[] = [
  { id: "morning-first", start: 9 * 60, end: 10 * 60 + 15 },
  { id: "morning-second", start: 10 * 60 + 30, end: 11 * 60 + 15 },
  { id: "afternoon", start: 13 * 60, end: 15 * 60 },
  { id: "late", start: 16 * 60, end: 16 * 60 + 30 },
];

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useIsomorphicLayoutEffect(() => {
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
  const builderRef = useRef<ServiceDurationBuilderHandle>(null);
  const timerRef = useRef<number | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  const stopAutoDemo = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => {
      builderRef.current?.toggleService("beard");
      timerRef.current = null;
    }, 620);
    return stopAutoDemo;
  }, [reduced, stopAutoDemo]);

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden bg-paper text-ink"
      onKeyDown={stopAutoDemo}
      onPointerDown={stopAutoDemo}
    >
      <div className="box-border h-full w-full p-[2%] pb-[20%]">
        {reduced !== null && (
          <ServiceDurationBuilder
            ref={builderRef}
            dayLabel="Today"
            gaps={gaps}
            initialSelectedIds={["cut"]}
            reducedMotion={reduced}
            services={services}
          />
        )}
      </div>
    </div>
  );
}
