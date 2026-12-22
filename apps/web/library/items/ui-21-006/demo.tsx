"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ZoomParallax } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

const tiles = [
  { src: "/library/samples/01.webp", alt: "A table of mezze, bread and stew", pos: "50% 50%" },
  { src: "/library/samples/02.webp", alt: "Baked fish with lemon and tomato", pos: "50% 50%" },
  { src: "/library/samples/03.webp", alt: "Adana kebab with rice", pos: "50% 50%" },
  { src: "/library/samples/04.webp", alt: "Two pieces of pistachio baklava", pos: "50% 50%" },
  { src: "/library/samples/07.webp", alt: "Pizza in a wood-fired oven", pos: "50% 50%" },
  { src: "/library/samples/08.webp", alt: "Salad bowl with avocado and chickpeas", pos: "50% 50%" },
  { src: "/library/samples/12.webp", alt: "Sliced steak with asparagus", pos: "50% 50%" },
];

function Tile({ src, alt, pos }: { src: string; alt: string; pos: string }) {
  return (
    <figure className="zoom-tile">
      <img
        alt={alt}
        decoding="async"
        height={900}
        loading="eager"
        src={src}
        style={{ objectPosition: pos }}
        width={1200}
      />
    </figure>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    let raf = 0;
    const start = performance.now();
    const ease = (value: number) =>
      value < 0.5 ? 4 * value * value * value : 1 - ((-2 * value + 2) ** 3) / 2;

    const animate = (now: number) => {
      const elapsed = (now - start) / 1000;
      const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      let position = max;
      if (elapsed < 0.35) position = 0;
      else if (elapsed < 2.9) position = ease((elapsed - 0.35) / 2.55) * max;
      scroller.scrollTop = position;
      if (elapsed < 2.9) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .zoom-scroller { height: 55cqw; scrollbar-width: none; }
        .zoom-scroller::-webkit-scrollbar { display: none; }
        .zoom-demo { --fd-zpx-bg: #eef0ec; --fd-zpx-gap: 1.2cqw; }
        .zoom-demo .fd-zpx-stage { padding: 3cqh 3cqw 12cqh; }
        .zoom-demo .fd-zpx-caption { height: 12cqh; padding-inline: 2cqw; }
        .zoom-demo .fd-zpx-overlay { padding: 5cqh 5cqw; }
        .zoom-demo .fd-zpx-overlay::before { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(to top, rgba(20, 24, 26, 0.62), rgba(20, 24, 26, 0) 58%); }
        .zoom-tile { position: relative; display: block; width: 100%; height: 100%; margin: 0; padding: 0; }
        .zoom-tile img { display: block; width: 100%; height: 100%; max-width: none; margin: 0; padding: 0; object-fit: cover; }
        .zoom-overlay-copy { color: white; text-shadow: 0 2px 22px rgba(20, 24, 26, 0.5); }
        .zoom-overlay-copy p { margin: 0 0 1cqh; font-family: var(--font-mono); font-size: 3.3cqw; font-weight: 600; line-height: 1; text-transform: uppercase; letter-spacing: 0.04em; }
        .zoom-overlay-copy h2 { margin: 0; max-width: 9ch; font-family: var(--font-display); font-size: 8cqw; font-stretch: 118%; font-weight: 800; line-height: 0.95; letter-spacing: -0.02em; }
        .zoom-caption { margin: 0; color: #5c666b; font-size: 3.2cqw; line-height: 1.15; text-align: center; white-space: nowrap; }
        .zoom-caption strong { color: #14181a; font-weight: 650; }
      `}</style>
      <div
        aria-label="Dish gallery scroll demo"
        className="zoom-scroller w-full overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-ink"
        ref={scrollerRef}
        tabIndex={0}
      >
        {reducedFrame !== null && (
          <ZoomParallax
            caption={
              <p className="zoom-caption">
                <strong>Seven plates</strong> · bread, grill, salad and sweet
              </p>
            }
            className="zoom-demo"
            overlay={
              <div className="zoom-overlay-copy">
                <p>Tonight’s menu</p>
                <h2>Start at the table.</h2>
              </div>
            }
            reducedMotion={reducedFrame}
            scrollContainer={scrollerRef}
            tiles={tiles.map((tile) => (
              <Tile key={tile.src} {...tile} />
            ))}
          />
        )}
      </div>
    </div>
  );
}
