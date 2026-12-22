"use client";

import { useEffect, useRef } from "react";
import ClearUpdatesBell from "./component";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const explicitPreviewPlay = root.closest("[data-preview-item]") !== null;
    if (!explicitPreviewPlay && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setTimeout(() => {
      root.querySelector<HTMLButtonElement>("button")?.click();
    }, 2200);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[5cqw] pb-[20cqw] pt-[4cqw] text-ink">
      <style>{`
        .updates-demo [data-slot="button"] { width: 11cqw; height: 11cqw; }
        .updates-demo [data-slot="button"] svg { width: 4.8cqw; height: 4.8cqw; }
        .updates-demo [data-slot="badge"] { min-width: 4.8cqw; padding-inline: 1.1cqw; font-size: 3.5cqw; line-height: 1.35; top: -1.7cqw; }
      `}</style>
      <div className="updates-demo shelf w-full p-[4.5cqw]">
        <div className="flex items-center justify-between gap-[4cqw]">
          <div className="min-w-0">
            <p className="display text-[7.2cqw] leading-none">Service board</p>
            <p className="mt-[1.6cqw] text-[4.7cqw] leading-snug text-steel">Table 8 is ready · 3 notes since 18:30</p>
          </div>
          <div className="shrink-0 pt-[1cqw]">
            <ClearUpdatesBell />
          </div>
        </div>
      </div>
    </div>
  );
}
