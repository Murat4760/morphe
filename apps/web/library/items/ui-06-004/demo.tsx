"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import DiagonalCarousel from "./component";

const stageWidth = 280;
const stageHeight = 210;

const items = [
  {
    src: "/library/samples/03.webp",
    title: "Adana kebab",
    alt: "Adana kebab with rice",
  },
  {
    src: "/library/samples/08.webp",
    title: "Chickpea salad",
    alt: "Salad bowl with avocado and chickpeas",
  },
  {
    src: "/library/samples/12.webp",
    title: "Sliced steak",
    alt: "Sliced steak with asparagus",
  },
  {
    src: "/library/samples/04.webp",
    title: "Pistachio baklava",
    alt: "Two pieces of pistachio baklava",
  },
];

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
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const steps: Array<[number, number]> = [
      [500, 1],
      [2300, 2],
      [4100, 3],
      [5900, 0],
    ];
    timersRef.current = steps.map(([delay, value]) =>
      window.setTimeout(() => setActiveIndex(value), delay),
    );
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
          <DiagonalCarousel
            items={items}
            activeIndex={reduced ? 1 : activeIndex}
            onActiveIndexChange={setActiveIndex}
            loop
            slideSize={80}
            rotationStep={12}
            verticalStep={18}
            inactiveScale={0.62}
            reducedMotion={!reduced ? false : true}
            showDots={false}
            slideClassName="gap-1"
            labelClassName="text-[13px] font-semibold text-ink"
            imageClassName="rounded-lg shadow-md"
            controlsClassName="bottom-auto left-1/2 right-auto top-1 mx-0 -translate-x-1/2 border-rail bg-white/90 text-ink"
          />
        )}
      </Stage>
    </div>
  );
}
