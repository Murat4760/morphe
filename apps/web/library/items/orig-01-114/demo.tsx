"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import TimeOfDayWash from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [hour, setHour] = useState(8.75);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => setHour(20.4), 420);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const evening = hour >= 17;

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden">
      <TimeOfDayWash hour={hour}>
        <p className="tdw-kicker">{evening ? "Evening preview" : "Morning preview"}</p>
        <h2>{evening ? "Dinner in deep dusk" : "Breakfast in pale light"}</h2>
        <p className="tdw-detail">Today 18:00 to 22:30 · kitchen closes at 22:00</p>
      </TimeOfDayWash>
    </div>
  );
}
