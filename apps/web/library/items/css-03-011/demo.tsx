"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import RotaryKnob from "./component";

const roastNames = ["", "Mild", "Light", "Medium", "Dark", "Bold"];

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
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [roast, setRoast] = useState(3);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const steps: Array<[number, number]> = [
      [500, 4],
      [2900, 2],
      [5000, 3],
    ];
    timersRef.current = steps.map(([delay, value]) => window.setTimeout(() => setRoast(value), delay));
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div
      ref={rootRef}
      className="roast-demo @container flex h-full w-full items-center justify-center overflow-hidden bg-paper pb-14 text-ink"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <style>{`
        .roast-demo .knob-num { font-size: 13px; }
      `}</style>
      <section className="shelf grid w-[89cqw] grid-cols-[40cqw_minmax(0,1fr)] items-center gap-[2.5cqw] p-[2.2cqw]" aria-labelledby="roast-title">
        <div className="flex justify-center">
          <RotaryKnob
            min={1}
            max={5}
            step={1}
            major={2}
            value={roast}
            unit=" roast level"
            ariaLabel="Choose roast level"
            ariaDescribedBy="roast-hint"
            onInput={setRoast}
            style={
              {
                "--knob-size": "40cqw",
                "--knob-body": "var(--color-ink)",
                "--knob-mark": "var(--color-paper)",
                "--knob-ink": "var(--color-ink)",
                "--knob-rest": "var(--color-rail)",
                "--knob-on": "var(--color-plate)",
              } as CSSProperties
            }
          />
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[3.2cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Roast choice
          </p>
          <p id="roast-title" className="display mt-[1.5cqw] whitespace-nowrap text-[6.7cqw] leading-none">
            {roast} · {roastNames[roast]}
          </p>
          <p className="mt-[1.4cqw] text-[4cqw] font-semibold leading-tight">For the mushroom flatbread</p>
          <p id="roast-hint" className="mt-[1.2cqw] text-[3.1cqw] leading-tight text-steel">
            Drag, or use the arrow keys.
          </p>
        </div>
      </section>
    </div>
  );
}
