"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import OrderCutoffLine from "./component";

const beforeCutoff = new Date(2026, 3, 24, 15, 45);
const afterCutoff = new Date(2026, 3, 24, 18, 0, 30);

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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
  const reduced = usePreviewReducedMotion(rootRef);
  const [now, setNow] = useState(beforeCutoff);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => setNow(afterCutoff), 1400);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "20%" }}>
      <OrderCutoffLine now={now} closedWeekdays={[0]} cutoffMinutes={18 * 60} />
    </div>
  );
}
