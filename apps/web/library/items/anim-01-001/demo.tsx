"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ThinkingOrb } from "./component";
import type { OrbState } from "./types";

const steps: Array<[OrbState, string]> = [
  ["searching", "Checking tonight's tables"],
  ["solving", "Holding 19:30 for two"],
  ["composing", "Sending your confirmation"],
  ["breathing", "Table held for 19:30"],
];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);
  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timers = steps.slice(1).map((_, index) => window.setTimeout(() => setStep(index + 1), (index + 1) * 1800));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame]);

  const [state, label] = steps[step];

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[4cqw] pt-[7cqw] pb-[max(64px,22cqw)]">
      <div className="shelf flex w-full max-w-[88cqw] items-center gap-[4cqw] p-[4cqw]">
        <div className="shrink-0 rounded-full bg-white">
          <ThinkingOrb state={state} size={64} theme="light" aria-label={label} style={{ width: "max(72px, 22cqw)", height: "max(72px, 22cqw)" }} />
        </div>
        <div className="min-w-0" aria-live="polite">
          <p className="text-[5.2cqw] font-semibold leading-tight">{label}</p>
          <p className="mt-[1cqw] text-[4cqw] leading-snug text-steel">Dinner from 18:00 · £20 deposit</p>
        </div>
      </div>
      </div>
    </div>
  );
}
