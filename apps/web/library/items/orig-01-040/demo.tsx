"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import FloorByFloorGuide from "./component";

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
  const [floor, setFloor] = useState("ground");
  const interruptedRef = useRef(false);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    interruptedRef.current = false;
    const timers = [
      window.setTimeout(() => {
        if (!interruptedRef.current) setFloor("first");
      }, 540),
      window.setTimeout(() => {
        if (!interruptedRef.current) setFloor("roof");
      }, 1120),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [reducedFrame]);

  return (
    <div
      ref={rootRef}
      className="h-full w-full"
      onPointerDown={() => {
        interruptedRef.current = true;
      }}
      onKeyDown={() => {
        interruptedRef.current = true;
      }}
    >
      <FloorByFloorGuide initialFloor={floor} />
    </div>
  );
}
