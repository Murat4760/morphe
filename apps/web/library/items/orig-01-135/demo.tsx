"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import IsometricTablePlan, { type TablePlanTable } from "./component";

const tables: TablePlanTable[] = [
  { id: "t1", label: "T1", seats: 2, view: "Street", window: true, x: 19, y: 24, width: 17, depth: 23 },
  { id: "t2", label: "T2", seats: 4, view: "Street", window: true, x: 48, y: 21, width: 20, depth: 25 },
  { id: "t3", label: "T3", seats: 2, view: "Garden", window: true, x: 78, y: 31, width: 16, depth: 22 },
  { id: "t4", label: "T4", seats: 4, view: "Centre", window: false, x: 31, y: 61, width: 20, depth: 25 },
  { id: "t5", label: "T5", seats: 6, view: "Quiet corner", window: false, x: 66, y: 66, width: 24, depth: 28 },
];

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
  const interacted = useRef(false);
  const reduced = usePreviewReducedMotion(rootRef);
  const [selected, setSelected] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const selectTimer = window.setTimeout(() => {
      if (!interacted.current) setSelected("t4");
    }, 360);
    const turnTimer = window.setTimeout(() => {
      if (!interacted.current) setRotation(1);
    }, 900);
    return () => {
      window.clearTimeout(selectTimer);
      window.clearTimeout(turnTimer);
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <IsometricTablePlan
        tables={tables}
        selectedId={selected}
        rotation={rotation}
        onSelect={(id) => {
          interacted.current = true;
          setSelected(id);
        }}
        onRotationChange={(next) => {
          interacted.current = true;
          setRotation(next);
        }}
      />
    </div>
  );
}
