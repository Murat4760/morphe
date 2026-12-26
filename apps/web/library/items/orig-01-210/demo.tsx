"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import DonenessGuide from "./component";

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
  const [value, setValue] = useState(1);
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    if (reducedFrame !== false || userInteracted) return undefined;
    const pass = [2, 3, 4, 0, 1];
    const timers = pass.map((step, index) => window.setTimeout(() => setValue(step), 850 * (index + 1)));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame, userInteracted]);

  return (
    <div ref={rootRef} className="h-full w-full bg-paper" style={{ boxSizing: "border-box", paddingBottom: "56px" }}>
      <DonenessGuide
        title="Grill doneness"
        value={value}
        onValueChange={(next) => {
          setUserInteracted(true);
          setValue(next);
        }}
      />
    </div>
  );
}
