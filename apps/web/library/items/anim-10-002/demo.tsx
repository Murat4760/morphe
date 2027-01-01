"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  HammerIcon,
  HousePlugIcon,
  PaintBucketIcon,
  ShieldCheckIcon,
  WrenchIcon,
  type WrenchIconHandle,
} from "./component";

const work = [
  { id: "seal", label: "Fridge seal replaced", detail: "Cold room holding steady", Icon: WrenchIcon },
  { id: "rail", label: "Pass rail repaired", detail: "Plates land level again", Icon: HammerIcon },
  { id: "paint", label: "Walls repainted", detail: "Back wall drying overnight", Icon: PaintBucketIcon },
  { id: "circuit", label: "Oven circuit checked", detail: "Both decks back in use", Icon: HousePlugIcon },
  { id: "handover", label: "Handover check at 08:30", detail: "Doors open at 12:00", Icon: ShieldCheckIcon },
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
  const iconRefs = useRef<Record<string, WrenchIconHandle | null>>({});
  const [stepIndex, setStepIndex] = useState(0);
  const activeIndex = reducedFrame === true ? 4 : stepIndex;
  const active = work[activeIndex] ?? work[0];

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const interval = window.setInterval(() => {
      setStepIndex((index) => (index + 1) % work.length);
    }, 1050);
    return () => window.clearInterval(interval);
  }, [reducedFrame]);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    let cancelled = false;
    const frame = window.requestAnimationFrame(() => {
      if (!cancelled) iconRefs.current[active.id]?.startAnimation();
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
    };
  }, [active.id, reducedFrame]);

  return (
    <div ref={rootRef} className="@container h-full w-full bg-paper text-ink" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <section className="shelf box-border flex h-full w-full flex-col overflow-hidden p-[2cqw]" aria-label="Closed for refit notice">
        <header className="flex items-start justify-between gap-[2cqw] border-b border-rail pb-[1cqw]">
          <div className="min-w-0">
            <h2 className="display text-[clamp(1rem,5cqw,2rem)] leading-none">Closed for refit</h2>
            <p className="mt-[0.65cqw] text-[clamp(0.625rem,2.7cqw,0.95rem)] font-semibold leading-tight text-steel">Thursday morning work list</p>
          </div>
          <p className="shrink-0 rounded-[0.7cqw] border border-ink px-[1cqw] py-[0.45cqw] text-[clamp(0.625rem,2.5cqw,0.9rem)] font-bold leading-none">12:00</p>
        </header>

        <ol className="mt-[1cqw] grid min-h-0 flex-1 content-between gap-[0.55cqw]">
          {work.map((job, index) => {
            const Icon = job.Icon;
            const current = index === activeIndex;
            return (
              <li
                key={job.id}
                aria-current={current ? "step" : undefined}
                className={`flex min-h-0 items-center gap-[1.1cqw] rounded-[0.9cqw] border px-[0.9cqw] py-[0.45cqw] ${current ? "border-ink bg-paper" : "border-transparent"}`}
              >
                <span className={`flex size-[clamp(1.45rem,6.4cqw,2.7rem)] shrink-0 items-center justify-center rounded-full border ${current ? "border-ink bg-ink text-paper" : "border-rail bg-white text-ink"}`}>
                  <Icon
                    ref={(instance) => {
                      iconRefs.current[job.id] = instance;
                    }}
                    aria-hidden="true"
                    size={24}
                    className="w-[62%] [&_svg]:h-auto [&_svg]:w-full"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[clamp(0.625rem,3cqw,1rem)] font-bold leading-[1.08]">{job.label}</span>
                  <span className="mt-[0.2cqw] block truncate text-[clamp(0.5625rem,2.4cqw,0.85rem)] font-semibold leading-[1.05] text-steel">{job.detail}</span>
                </span>
              </li>
            );
          })}
        </ol>

        <p role="status" aria-live="polite" className="mt-[0.9cqw] truncate border-t border-rail pt-[0.75cqw] text-[clamp(0.625rem,2.6cqw,0.95rem)] font-bold leading-none text-steel">
          Now showing: {active.label}
        </p>
      </section>
    </div>
  );
}
