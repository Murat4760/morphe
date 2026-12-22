"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import HorizontalPinGallery, { type GalleryItem } from "./component";

const stageWidth = 560;
const stageHeight = 308;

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

function DishImage({ src, alt }: { src: string; alt: string }) {
  return <img alt={alt} className="dish-art" height="900" src={src} width="1200" />;
}

const items: GalleryItem[] = [
  {
    title: "Seed crust sourdough",
    meta: "Contains gluten",
    year: "£4.50",
    art: <DishImage alt="Round sourdough loaf" src="/library/samples/09.webp" />,
  },
  {
    title: "Baked fish, lemon",
    meta: "Contains fish",
    year: "£18",
    art: <DishImage alt="Baked fish with lemon and tomato" src="/library/samples/02.webp" />,
  },
  {
    title: "Pistachio baklava",
    meta: "Contains nuts, gluten",
    year: "£7",
    art: <DishImage alt="Two pieces of pistachio baklava" src="/library/samples/04.webp" />,
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    let raf = 0;
    const start = performance.now();
    const ease = (value: number) => (value < 0.5 ? 4 * value * value * value : 1 - ((-2 * value + 2) ** 3) / 2);
    const animate = (now: number) => {
      const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      const elapsed = (now - start) / 1000;
      let position = 0;
      if (elapsed < 0.25) position = 0;
      else if (elapsed < 4.8) position = ease((elapsed - 0.25) / 4.55) * max;
      else position = max;
      scroller.scrollTop = position;
      if (elapsed < 5.1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .hpg-scroller { container-type: size; scrollbar-width: none; }
          .hpg-scroller::-webkit-scrollbar { display: none; }
          .dish-hpg { --fd-hpg-bg: #eef0ec; --fd-hpg-ink: #14181a; --fd-hpg-muted: #5c666b; --fd-hpg-card-w: calc(var(--fd-hpg-vw, 560px) * .68); --fd-hpg-gap: 30px; }
          .dish-hpg .fd-hpg-pin { grid-template-rows: 52px minmax(0, 1fr) 22px; padding: 8px 0 6px; }
          .dish-hpg .fd-hpg-head { align-items: center; gap: 18px; padding: 0 22px 8px; }
          .dish-hpg .fd-hpg-count { gap: 7px; font-size: 18px; }
          .dish-hpg .fd-hpg-count-now { font-size: 31px; }
          .dish-hpg .fd-hpg-roll { transition-duration: 0ms; }
          .dish-hpg .fd-hpg-viewport { min-height: 0; }
          .dish-hpg .fd-hpg-card { gap: 8px; }
          .dish-hpg .fd-hpg-frame { border-radius: 18px; box-shadow: 0 0 0 1px rgba(20,24,26,.12); }
          .dish-hpg .fd-hpg-cap { left: 10px; bottom: 9px; padding: 5px 8px; font-size: 11px; }
          .dish-hpg .fd-hpg-info { gap: 2px 8px; padding: 0 2px; }
          .dish-hpg .fd-hpg-i { display: none; }
          .dish-hpg .fd-hpg-title { overflow: hidden; font-size: 24px; line-height: 1.05; text-overflow: ellipsis; white-space: nowrap; }
          .dish-hpg .fd-hpg-meta { display: none; }
          .dish-hpg .fd-hpg-year { display: block; font-size: 18px; font-variant-numeric: tabular-nums; }
          .dish-hpg .fd-hpg-foot { padding: 6px 20px 0; }
          .dish-hpg .fd-hpg-bar { width: 220px; }
          .dish-art { object-fit: cover; }
          .hpg-kicker { display: block; color: #5c666b; font: 700 11px/1 ui-monospace, monospace; letter-spacing: .07em; text-transform: uppercase; }
          .hpg-heading { display: block; margin-top: 4px; color: #14181a; font-size: 30px; font-weight: 700; letter-spacing: -0.03em; line-height: .95; }
          .dish-hpg[data-reduced] .fd-hpg-pin { height: 100cqh; }
          .dish-hpg[data-reduced] .fd-hpg-track { height: 100%; }
          @media (prefers-reduced-motion: reduce) {
            .dish-hpg .fd-hpg-frame, .dish-hpg .fd-hpg-info, .dish-hpg .fd-hpg-roll { transition-duration: 120ms; }
          }
        `}</style>
        <div className="hpg-scroller h-full w-full overflow-y-auto" ref={scrollerRef}>
          <HorizontalPinGallery
            className="dish-hpg"
            heading={
<span className="hpg-heading">Three plates, one fire</span>
            }
            items={items}
            parallax={46}
            scrollContainer={scrollerRef}
          />
        </div>
      </Stage>
    </div>
  );
}
