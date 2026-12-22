"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Component from "./component";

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
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-[#f3f4f0] text-slate-950">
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

const buffetTree = {
  id: "buffet",
  label: "Hot buffet sides",
  children: [
    { id: "potatoes", label: "Roast potatoes", defaultChecked: true },
    { id: "greens", label: "Spring greens" },
  ],
};

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        const boxes = rootRef.current?.querySelectorAll<HTMLElement>('[role="checkbox"]');
        boxes?.[2]?.click();
      }, 500),
      window.setTimeout(() => {
        const boxes = rootRef.current?.querySelectorAll<HTMLElement>('[role="checkbox"]');
        boxes?.[1]?.click();
      }, 1150),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <div className="flex h-full w-full items-start justify-center pt-[2px]">
          <div className="w-[264px] rounded-xl border border-slate-300 bg-white px-3 shadow-sm">
            <Component tree={buffetTree} />
          </div>
        </div>
      </Stage>
    </div>
  );
}
