"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import GalleryLayoutPair, { type GalleryLayout } from "./component";

const stageWidth = 280;
const stageHeight = 154;

const dishes = [
  { name: "Mezze table", price: "£12", src: "/library/samples/01.webp", alt: "A table of mezze, bread and stew" },
  { name: "Baked fish", price: "£18", src: "/library/samples/02.webp", alt: "Baked fish with lemon and tomato" },
  { name: "Baklava", price: "£7", src: "/library/samples/04.webp", alt: "Two pieces of pistachio baklava" },
  { name: "Green salad", price: "£9", src: "/library/samples/08.webp", alt: "Salad bowl with avocado and chickpeas" },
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
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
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
  const [layout, setLayout] = useState<GalleryLayout>("grid");

  useEffect(() => {
    if (reduced !== false) return undefined;
    const steps: Array<[number, GalleryLayout]> = [
      [500, "list"],
      [1800, "grid"],
      [3000, "list"],
      [4400, "grid"],
    ];
    timersRef.current = steps.map(([delay, value]) => window.setTimeout(() => setLayout(value), delay));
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
        <div className="flex h-full flex-col bg-paper px-3 py-2 text-ink">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.08em] text-steel">
                Tonight
              </p>
              <h2 className="display mt-1 text-[18px] leading-none">Dish gallery</h2>
            </div>
            <GalleryLayoutPair value={layout} onValueChange={setLayout} />
          </div>

          {layout === "grid" ? (
            <ul className="mt-2 grid min-h-0 flex-1 grid-cols-2 gap-1.5">
              {dishes.map((dish) => (
                <li key={dish.name} className="min-w-0">
                  <img
                    alt={dish.alt}
                    className="h-[28px] w-full rounded-sm object-cover"
                    height={900}
                    src={dish.src}
                    width={1200}
                  />
                  <p className="mt-0.5 flex items-baseline justify-between gap-1 text-[10px] font-semibold leading-none">
                    <span className="truncate">{dish.name}</span>
                    <span className="tabular-nums">{dish.price}</span>
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="mt-2 grid min-h-0 flex-1 content-start gap-0.5">
              {dishes.map((dish) => (
                <li key={dish.name} className="flex min-w-0 items-center gap-2 border-b border-rail pb-0.5">
                  <img
                    alt={dish.alt}
                    className="size-[18px] shrink-0 rounded-sm object-cover"
                    height={900}
                    src={dish.src}
                    width={1200}
                  />
                  <p className="min-w-0 flex-1 truncate text-[10px] font-semibold leading-none">{dish.name}</p>
                  <p className="text-[10px] leading-none tabular-nums">{dish.price}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Stage>
    </div>
  );
}
