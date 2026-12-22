"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import SwipeSavedDishes from "./component";

const stageWidth = 560;
const stageHeight = 308;

const dishes = [
  {
    id: "rice-salad",
    title: "Herb rice salad",
    detail: "£9 · vegan · contains nuts",
    meta: "09:20",
    fresh: true,
  },
  {
    id: "chicken",
    title: "Wood-fired chicken",
    detail: "£16 · lemon, rice and herbs",
    meta: "Tue",
  },
] as const;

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

  useEffect(() => {
    if (reduced !== false) return undefined;
    const clickMore = (index: number) => {
      rootRef.current
        ?.querySelectorAll<HTMLButtonElement>(".swipe-more")
        [index]?.click();
    };
    timersRef.current = [
      window.setTimeout(() => clickMore(0), 400),
      window.setTimeout(() => clickMore(0), 2200),
      window.setTimeout(() => clickMore(1), 2550),
      window.setTimeout(() => clickMore(1), 4600),
    ];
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
        <div className="flex h-full items-start justify-center bg-paper px-5 pt-2">
          <SwipeSavedDishes helpText="" items={dishes} reducedMotion={reduced === true} />
        </div>
      </Stage>
    </div>
  );
}
