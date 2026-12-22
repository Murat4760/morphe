"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import PickupDelayNotice, { type PickupLoadLevel } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [level, setLevel] = useState<PickupLoadLevel>("on-time");

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timers = [
      window.setTimeout(() => setLevel("busy"), 540),
      window.setTimeout(() => setLevel("very-busy"), 1120),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <PickupDelayNotice level={level} updatedAt="18:40" />
    </div>
  );
}
