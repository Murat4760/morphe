"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import ExplodedDishLayers from "./component";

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

function DemoScene({ startOpen, reduced }: { startOpen: boolean; reduced: boolean }) {
  const interacted = useRef(false);
  const [spread, setSpread] = useState(startOpen ? 100 : 0);

  useEffect(() => {
    if (reduced) return undefined;
    const timer = window.setTimeout(() => {
      if (!interacted.current) setSpread(100);
    }, 360);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const stopAutoDemo = () => {
    interacted.current = true;
  };

  return (
    <div className="h-full w-full" onKeyDown={stopAutoDemo} onPointerDown={stopAutoDemo}>
      <ExplodedDishLayers dishName="Lunch layers" value={spread} onValueChange={setSpread} />
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      {reduced !== null && <DemoScene key={String(reduced)} reduced={reduced} startOpen={reduced} />}
    </div>
  );
}
