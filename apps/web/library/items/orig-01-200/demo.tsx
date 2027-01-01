"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import HeatToleranceFilter, { type HeatDish, type HeatLevel } from "./component";

const levels: HeatLevel[] = [
  { value: 0, word: "mild" },
  { value: 1, word: "warm" },
  { value: 2, word: "hot" },
  { value: 3, word: "fiery" },
];

const dishes: HeatDish[] = [
  { name: "Tomato soup", level: 0 },
  { name: "Pepper paneer", level: 1 },
  { name: "Chilli prawns", level: 2 },
  { name: "Jerk pork", level: 3 },
];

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
  const [tolerance, setTolerance] = useState(3);
  const [userInteracted, setUserInteracted] = useState(false);

  useEffect(() => {
    if (reducedFrame !== false || userInteracted) return undefined;
    const steps = [2, 1];
    const timers = steps.map((next, i) => window.setTimeout(() => setTolerance(next), 600 + i * 800));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame, userInteracted]);

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper text-ink" style={{ boxSizing: "border-box", paddingBottom: "58px" }}>
      <div className="w-full max-w-full px-[2cqw] pt-[2cqw]">
        <section className="shelf box-border w-full max-w-full p-[2.4cqw]" aria-label="Heat filter for tonight's mains">
          <div style={{ fontSize: "2.7cqw" }}>
            <HeatToleranceFilter
              levels={levels}
              dishes={dishes}
              tolerance={tolerance}
              onToleranceChange={(next) => {
                setUserInteracted(true);
                setTolerance(next);
              }}
              label="Tonight's mains, how hot can you go?"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
