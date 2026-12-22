"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import DoorReveal from "./component";

const stageWidth = 280;
const stageHeight = 210;
const roomId = "css-03-009-room";

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = outer.current;
    if (!element) return undefined;
    const update = () => setScale(Math.max(0.1, element.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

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
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timersRef.current = [window.setTimeout(() => setOpen(true), 450)];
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
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      <Stage>
        {reduced !== null && (
          <div className="px-2 pt-1">
            <div className="flex h-11 items-center justify-between gap-2">
              <div>
                <p className="display text-[14px] leading-none">Dining room</p>
                <p className="pt-1 text-[11px] leading-none text-steel">Drag either door.</p>
              </div>
              <button
                type="button"
                className="h-11 rounded-md bg-ink px-3 text-[13px] font-bold leading-tight text-paper"
                aria-controls={roomId}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
              >
                {open ? "Close room" : "Preview room"}
              </button>
            </div>
            <div className="mx-auto mt-1 w-fit rounded-t-md border border-rail bg-white p-0.5 shadow-[inset_0_0_0_1px_rgba(20,24,26,0.08)]">
              <DoorReveal
                insideId={roomId}
                open={open}
                onOpenChange={setOpen}
                reducedMotion={reduced}
                openAngle={96}
                height={92}
                openLabel="Open the dining room doors"
                closeLabel="Close the dining room doors"
              >
                <div className="relative h-full w-full overflow-hidden text-left">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Portable local sample. */}
                  <img
                    src="/library/samples/06.webp"
                    alt=""
                    width={176}
                    height={92}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-ink/80 px-2 py-0.5 text-center">
                    <p className="text-[12px] font-semibold leading-tight text-paper">Open 12:00-22:30</p>
                  </div>
                </div>
              </DoorReveal>
            </div>
          </div>
        )}
      </Stage>
    </div>
  );
}
