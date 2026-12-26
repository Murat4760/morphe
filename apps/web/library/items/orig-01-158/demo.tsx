"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import BeforeTheShowPlanner, { type CourseLength } from "./component";

const courseLengths: CourseLength[] = [
  { id: "one", label: "One course", minutes: 45 },
  { id: "two", label: "Two courses", minutes: 80 },
  { id: "three", label: "Three courses", minutes: 115 },
];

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
  const timerRef = useRef<number | null>(null);
  const interruptedRef = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [walk, setWalk] = useState<number | null>(10);

  useEffect(() => {
    if (reduced !== false || interruptedRef.current) return undefined;
    timerRef.current = window.setTimeout(() => setWalk(25), 850);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [reduced]);

  const stopDemo = () => {
    interruptedRef.current = true;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden pb-[18%]"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <BeforeTheShowPlanner
        courseLengths={courseLengths}
        defaultShowTime="19:00"
        walkMinutes={walk}
        onWalkMinutesChange={setWalk}
        serviceStart="17:30"
      />
    </div>
  );
}
