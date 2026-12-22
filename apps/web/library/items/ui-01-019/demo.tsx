"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ProgressiveBlur } from "./component";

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

const dishes = [
  ["07", "Pizza in a wood-fired oven", "Wood-fired flatbread"],
  ["02", "Baked fish with lemon and tomato", "Baked fish"],
  ["08", "Salad bowl with avocado and chickpeas", "Garden salad"],
  ["03", "Adana kebab with rice", "Adana kebab"],
  ["04", "Two pieces of pistachio baklava", "Baklava"],
  ["12", "Sliced steak with asparagus", "Sliced steak"],
] as const;

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    let raf = 0;
    let start = 0;
    const duration = 4500;
    const stopAutomation = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const step = (now: number) => {
      if (!start) start = now;
      const progress = Math.min(1, (now - start) / duration);
      const travel = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
      const ease = 0.5 - Math.cos(progress * Math.PI) / 2;
      scroller.scrollLeft = travel * ease;
      raf = progress < 1 ? requestAnimationFrame(step) : 0;
    };
    raf = requestAnimationFrame(step);
    scroller.addEventListener("pointerdown", stopAutomation);
    scroller.addEventListener("wheel", stopAutomation, { passive: true });
    return () => {
      stopAutomation();
      scroller.removeEventListener("pointerdown", stopAutomation);
      scroller.removeEventListener("wheel", stopAutomation);
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      {reduced !== null && (
        <>
          <div className="absolute inset-x-[6cqw] top-[5cqw] flex items-end justify-between gap-[4cqw]">
            <div className="min-w-0">
              <p className="font-mono text-[3.8cqw] font-semibold uppercase tracking-[0.08em] text-steel">Tonight</p>
              <h2 className="display mt-[1cqw] text-[8cqw] leading-none">Small plates</h2>
            </div>
            <p className="pb-[0.7cqw] text-right text-[4cqw] font-semibold leading-tight text-steel">17:00 to 22:30</p>
          </div>
          <div className="absolute inset-x-0 top-[22cqw] h-[32cqw]">
            <div
              ref={scrollerRef}
              className="h-full overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              aria-label="Dish photographs"
            >
              <div className="flex h-full w-max gap-[2.5cqw] px-[6cqw]">
                {dishes.map(([number, alt, label]) => (
                  <figure key={number} className="relative h-full w-[34cqw] shrink-0 overflow-hidden rounded-[2.2cqw] bg-rail">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/library/samples/${number}.webp`}
                      alt={alt}
                      width={1200}
                      height={900}
                      className="size-full object-cover"
                      draggable={false}
                    />
                    <figcaption className="absolute bottom-[1.7cqw] left-[1.7cqw] rounded-[1.2cqw] bg-ink px-[2cqw] py-[1cqw] text-[3.9cqw] font-semibold leading-none text-paper">
                      {label}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
            <ProgressiveBlur
              direction="left"
              blurLayers={8}
              blurIntensity={0.45}
              className="absolute inset-y-0 left-0 z-10 w-[18cqw]"
            />
            <ProgressiveBlur
              direction="right"
              blurLayers={8}
              blurIntensity={0.45}
              className="absolute inset-y-0 right-0 z-10 w-[18cqw]"
            />
          </div>
        </>
      )}
    </div>
  );
}
