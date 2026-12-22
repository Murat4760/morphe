"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

import { DitherCard } from "./component";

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
  const reduced = useStandaloneReducedMotion(rootRef);
  const [unit, setUnit] = useState(1);
  const [demoActive, setDemoActive] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const update = () => setUnit(Math.max(0.5, root.clientWidth / 280));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced !== false) return undefined;

    let timers: number[] = [];
    const clearTimers = () => {
      for (const timer of timers) window.clearTimeout(timer);
      timers = [];
    };
    const stop = () => {
      clearTimers();
      setDemoActive(false);
    };

    timers = [
      window.setTimeout(() => setDemoActive(true), 400),
      window.setTimeout(() => setDemoActive(false), 3300),
    ];
    root.addEventListener("pointermove", stop, { once: true });
    root.addEventListener("focusin", stop, { once: true });
    return () => {
      root.removeEventListener("pointermove", stop);
      root.removeEventListener("focusin", stop);
      stop();
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`.dither-card-demo-active .dcn-card-boost{opacity:1;transition-delay:var(--dcn-in)}`}</style>
      <div className="flex h-[55cqw] w-full items-center justify-center px-[5cqw]">
        <DitherCard
          glow="top-right"
          interactive={reduced === false}
          color="#5c666b"
          reach={Math.round(70 * unit)}
          strength={0.16}
          cell={Math.max(2, 2.2 * unit)}
          radius={Math.max(8, Math.round(10 * unit))}
          className={`w-[82cqw] gap-0 py-0 ${demoActive ? "dither-card-demo-active" : ""}`}
        >
          <div className="px-[4cqw] py-[3.5cqw]">
            <div className="flex items-center justify-end gap-[3cqw]">
              <p className="rounded-[1.5cqw] border border-rail bg-white px-[2cqw] py-[1cqw] font-mono text-[4.2cqw] font-semibold leading-none">€18.50</p>
            </div>
            <h3 className="display mt-[3cqw] text-[5.8cqw] leading-[1.08]">
              Sea bass with lemon
            </h3>
            <p className="mt-[1.6cqw] text-[3.8cqw] leading-snug text-steel">
              Herb potatoes, citrus salad and brown butter.
            </p>
            <div className="mt-[3cqw] flex items-center justify-between gap-[3cqw] border-t border-rail pt-[2.2cqw] text-[3.2cqw] leading-none text-steel">
              <p>Contains fish</p>
              <p>From 17:00</p>
            </div>
          </div>
        </DitherCard>
      </div>
    </div>
  );
}
