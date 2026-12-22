"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import SplitButton from "./component";

const stageWidth = 280;
const stageHeight = 210;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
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
  const [, setChoice] = useState("Pickup");

  useEffect(() => {
    if (reduced !== false) return undefined;
    const steps: Array<[number, boolean]> = [
      [250, true],
      [3100, false],
    ];
    timersRef.current = steps.map(([delay, value]) => window.setTimeout(() => setOpen(value), delay));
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
        <div className="flex h-full flex-col items-center pt-8">
          <div className="w-full">
            {reduced !== null ? (
              <SplitButton
                mainButton="Choose order type"
                buttons={["Pickup", "Delivery"]}
                open={open}
                onOpenChange={setOpen}
                onSelect={setChoice}
                backLabel="Back to order type"
              />
            ) : null}
          </div>
        </div>
      </Stage>
    </div>
  );
}
