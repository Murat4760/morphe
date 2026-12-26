"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import WalkTimeRings from "./component";

function useStillWithoutPreview(rootRef: RefObject<HTMLDivElement | null>) {
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setStill(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return still;
}

function DemoScene({ still }: { still: boolean }) {
  const touched = useRef(false);
  const [choice, setChoice] = useState(still ? "park-gate" : "bus-stop");

  useEffect(() => {
    if (still) return undefined;
    const timer = window.setTimeout(() => {
      if (!touched.current) setChoice("park-gate");
    }, 520);
    return () => window.clearTimeout(timer);
  }, [still]);

  const stopAutoDemo = () => {
    touched.current = true;
  };

  return (
    <div className="h-full w-full" onKeyDown={stopAutoDemo} onPointerDown={stopAutoDemo}>
      <WalkTimeRings selectedId={choice} onSelect={setChoice} />
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const still = useStillWithoutPreview(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "max(56px, 20%)" }}>
      {still !== null && <DemoScene key={String(still)} still={still} />}
    </div>
  );
}
