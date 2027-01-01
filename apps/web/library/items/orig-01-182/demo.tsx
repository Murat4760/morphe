"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import RepeatBookingDates, { buildRepeatDates, repeatDateKey, type RepeatRule } from "./component";

const startDate = new Date(2026, 0, 5, 12);
const rule: RepeatRule = { intervalWeeks: 2, weekday: 4, untilMonth: 5 };
const demoDates = buildRepeatDates(startDate, rule).map(repeatDateKey);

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

function toggleKey(keys: string[], key: string) {
  return keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key];
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [skipped, setSkipped] = useState<string[]>([]);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const demoToggle = (index: number) => {
      const key = demoDates[index];
      if (key) setSkipped((current) => toggleKey(current, key));
    };
    timersRef.current = [
      window.setTimeout(() => demoToggle(1), 850),
      window.setTimeout(() => demoToggle(1), 2500),
      window.setTimeout(() => demoToggle(3), 3300),
    ];
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      {reduced !== null && (
        <RepeatBookingDates
          startDate={startDate}
          initialRule={rule}
          skippedKeys={skipped}
          onToggleDate={(_key, next) => setSkipped(next)}
          reducedMotion={reduced}
        />
      )}
    </div>
  );
}
