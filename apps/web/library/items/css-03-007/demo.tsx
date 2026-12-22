"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import StickerPeel from "./component";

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
  const timeoutRef = useRef(0);
  const closeTimeoutRef = useRef(0);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [open, setOpen] = useState(false);
  const [syncedReduced, setSyncedReduced] = useState<boolean | null>(null);
  if (reduced !== syncedReduced) {
    setSyncedReduced(reduced);
    setOpen(reduced === true);
  }

  const clearDemoTimers = useCallback(() => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    timeoutRef.current = 0;
    closeTimeoutRef.current = 0;
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timeoutRef.current = window.setTimeout(() => setOpen(true), 450);
    closeTimeoutRef.current = window.setTimeout(() => setOpen(false), 3200);
    return clearDemoTimers;
  }, [clearDemoTimers, reduced]);

  const stopDemo = () => clearDemoTimers();

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      <div className="relative h-[55cqw]">
        <article className="shelf absolute inset-x-[3.5cqw] top-[3cqw] grid h-[49cqw] grid-cols-[40cqw_1fr] overflow-hidden">
          <div className="relative min-w-0 bg-ink">
            <img className="absolute inset-0 h-full w-full object-cover" src="/library/samples/04.webp" alt="Two pieces of pistachio baklava" />
            <div className="absolute left-[3cqw] top-[3cqw] size-[31cqw]">
              <StickerPeel
                code="SWEET12"
                codeLabel="Table code"
                offer="12%"
                offerSuffix="off"
                open={open}
                onOpenChange={setOpen}
                prompt="peel me"
                size="31cqw"
              />
            </div>
          </div>
          <div className="flex min-w-0 flex-col justify-center p-[3.5cqw]">
            <p className="font-mono text-[3.4cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">Menu special</p>
            <h1 className="display mt-[1.4cqw] text-[6cqw] leading-[1.02]">Baklava box</h1>
            <p className="mt-[1.5cqw] text-[4cqw] leading-[1.25] text-steel">Pistachio, honey, crisp layers.</p>
            <p className="mt-[2cqw] text-[4.2cqw] font-semibold leading-[1.25]">£12 <span className="font-normal text-steel">£10.50 with the code</span></p>
          </div>
        </article>
      </div>
    </div>
  );
}
