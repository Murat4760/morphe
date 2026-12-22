"use client";

import { useEffect, useRef } from "react";
import SaveButton from "./component";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const reducedStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        && !rootRef.current?.closest("[data-preview-item]");
      if (!reducedStill) {
        rootRef.current?.querySelector("button")?.click();
      }
    }, 520);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .save-stage { width: 300px; zoom: 0.82; padding-bottom: 45px; transform-origin: top center; }
        @container (min-width: 480px) {
          .save-stage { zoom: 1.45; }
        }
      `}</style>
      <div className="flex h-full w-full items-center justify-center px-[4cqw] pb-[56px]">
        <div ref={rootRef} className="save-stage shrink-0">
          <section className="overflow-visible rounded-[22px] border border-rail bg-white px-4 pt-2 pb-3 text-center shadow-[0_10px_28px_rgba(20,24,26,0.08)]">
            <h2 className="text-balance text-[20px] font-semibold leading-tight">
              Keep dinner ideas
            </h2>
            <p className="mt-1 text-[14px] leading-snug text-steel">
              Save this menu for your next meal.
            </p>
            <div className="mt-1.5 flex justify-center">
              <SaveButton />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
