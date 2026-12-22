"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import "./craft-time-ribbon.css";

export type CraftTimeStep = {
  id: string;
  label: string;
  minutes: number;
  durationLabel: string;
  detail: string;
};

type CraftTimeRibbonProps = {
  title: string;
  note?: string;
  steps: CraftTimeStep[];
  className?: string;
};

type RibbonStep = CraftTimeStep & {
  width: number;
};

function widthsFor(steps: CraftTimeStep[]): RibbonStep[] {
  const logs = steps.map((step) => Math.log10(Math.max(1, step.minutes)));
  const total = logs.reduce((sum, value) => sum + value, 0) || 1;
  const minimum = steps.length > 1 ? Math.min(14, 88 / steps.length) : 100;
  const floored = logs.map((value) => Math.max(minimum, (value / total) * 100));
  const floorTotal = floored.reduce((sum, value) => sum + value, 0) || 1;
  return steps.map((step, index) => ({
    ...step,
    width: (floored[index] / floorTotal) * 100,
  }));
}

function useStandaloneReducedMotion(rootRef: React.RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(() =>
    typeof window === "undefined" ? null : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function CraftTimeRibbon({ title, note, steps, className = "" }: CraftTimeRibbonProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [drawn, setDrawn] = useState(false);
  const ribbonSteps = useMemo(() => widthsFor(steps), [steps]);

  useEffect(() => {
    if (reduced === null) return undefined;
    if (reduced) {
      setDrawn(true);
      return undefined;
    }
    setDrawn(false);
    const timer = window.setTimeout(() => setDrawn(true), 70);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <section
      ref={rootRef}
      className={`craft-time-ribbon ${className}`.trim()}
      data-drawn={drawn ? "true" : "false"}
      data-reduced={reduced ? "true" : "false"}
      aria-label={title}
    >
      <div className="craft-time-ribbon__header">
        <h2 className="craft-time-ribbon__title">{title}</h2>
        {note && <p className="craft-time-ribbon__note">{note}</p>}
      </div>

      <div className="craft-time-ribbon__ribbon" aria-hidden="true">
        {ribbonSteps.map((step, index) => {
          const style = {
            "--craft-width": `${step.width}%`,
            "--craft-delay": `${120 + index * 150}ms`,
          } as CSSProperties;
          return (
            <div className="craft-time-ribbon__segment" data-tone={index % 3} style={style} key={step.id}>
              <span className="craft-time-ribbon__segment-label">
                <span className="craft-time-ribbon__segment-time">{step.durationLabel}</span>
                <span className="craft-time-ribbon__segment-name">{step.label}</span>
              </span>
            </div>
          );
        })}
      </div>

      <ol className="craft-time-ribbon__steps">
        {ribbonSteps.map((step) => (
          <li className="craft-time-ribbon__step" key={step.id}>
            <span className="craft-time-ribbon__step-time">{step.durationLabel}</span>
            <span className="craft-time-ribbon__step-label">{step.label}</span>
            <span className="craft-time-ribbon__step-detail">{step.detail}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
