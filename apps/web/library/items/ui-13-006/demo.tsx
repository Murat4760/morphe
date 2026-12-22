"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Skeleton } from "./component";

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
  const still = reducedFrame === true;
  const tone = still ? "animate-none" : "";

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[4cqw] pt-[4cqw] pb-[max(64px,22cqw)]">
      <style>{`@container (max-width: 320px) { .skeleton-zoom { zoom: 0.8; } }`}</style>
      <div className="skeleton-zoom shelf w-full max-w-[76cqw] p-[4cqw]" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading tonight&apos;s menu…</span>
        <div className="flex items-center gap-[3cqw]">
          <Skeleton className={`size-[12cqw] rounded-[2cqw] bg-rail/80 ${tone}`} />
          <div className="min-w-0 flex-1">
            <Skeleton className={`h-[4.5cqw] w-[70%] bg-rail/80 ${tone}`} />
            <Skeleton className={`mt-[1.5cqw] h-[3.5cqw] w-[45%] bg-rail/80 ${tone}`} />
          </div>
        </div>
        {[88, 96, 78].map((width) => (
          <div key={width} className="mt-[3cqw] flex items-center gap-[2cqw]">
            <div className="min-w-0 flex-1">
              <Skeleton className={`h-[3.5cqw] bg-rail/80 ${tone}`} style={{ width: `${width}%` }} />
              <Skeleton className={`mt-[1.2cqw] h-[2.8cqw] w-[55%] bg-rail/80 ${tone}`} />
            </div>
            <Skeleton className={`h-[3.5cqw] w-[10cqw] bg-rail/80 ${tone}`} />
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
