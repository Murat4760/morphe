"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import ParallaxSlider, { type ParallaxSlide } from "./component";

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

const slides: ParallaxSlide[] = [
  { title: "Baked fish", image: "/library/samples/02.webp", alt: "Baked fish with lemon and tomato", focus: "50% 50%" },
  { title: "Adana kebab", image: "/library/samples/03.webp", alt: "Adana kebab with rice", focus: "48% 55%" },
  { title: "Baklava", image: "/library/samples/04.webp", alt: "Two pieces of pistachio baklava", focus: "50% 52%" },
  { title: "Garden salad", image: "/library/samples/08.webp", alt: "Salad bowl with avocado and chickpeas", focus: "50% 48%" },
  { title: "Sliced steak", image: "/library/samples/12.webp", alt: "Sliced steak with asparagus", focus: "50% 55%" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const viewport = rootRef.current?.querySelector<HTMLElement>(".obsidian-parallax-slider__viewport");
    if (!viewport) return undefined;
    const nudge = () => {
      viewport.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", cancelable: true }));
    };
    timersRef.current = [900, 2700, 4500].map((delay) => window.setTimeout(nudge, delay));
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  };

  return (
    <div ref={rootRef} className="@container parallax-demo h-full w-full overflow-hidden bg-paper text-ink" onPointerDown={stopDemo} onKeyDown={stopDemo}>
      {reduced !== null && (
        <>
          <style>{`
            .parallax-demo .obsidian-parallax-slider{--obsidian-parallax-space:0px}
            .parallax-demo .obsidian-parallax-slider__caption,.parallax-demo .obsidian-parallax-slider[data-moving="true"] .obsidian-parallax-slider__caption{top:calc(100% + 2cqw);gap:1.5cqw;font-size:3.8cqw;line-height:1.1;opacity:1;transform:none}
            .parallax-demo .obsidian-parallax-slider__caption svg{width:3.5cqw;height:3.5cqw}
          `}</style>
          <div className="pt-[3cqw]">
          <ParallaxSlider
            slides={slides}
            label="Dish gallery"
            orientation="portrait"
            parallax={0.28}
            scrollOnWheel
            className="[--obsidian-parallax-slide-width:33cqw] [--obsidian-parallax-slide-height:45cqw] [--obsidian-parallax-gap:3cqw] [--obsidian-parallax-fade:5cqw] [--obsidian-parallax-space:0px] [--obsidian-parallax-radius:2cqw]"
          />
          </div>
        </>
      )}
    </div>
  );
}
