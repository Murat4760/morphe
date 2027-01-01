"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ScrollChoreography } from "./component";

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const scroller = rootRef.current?.querySelector<HTMLElement>("[data-scroll-choreography]");
    if (!scroller) return undefined;

    let raf = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const cycle = ((now - start) / 1000) % 6.4;
      let progress = 0.06;
      if (cycle < 2) progress = 0.06;
      else if (cycle < 4) progress = 0.06 + ((cycle - 2) / 2) * 0.94;
      else if (cycle < 4.8) progress = 1;
      else progress = 1 - ((cycle - 4.8) / 1.6) * 0.94;
      const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      scroller.scrollTop = progress * max;
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-0 bottom-[58px] top-0">
        <ScrollChoreography
          images={{
            topLeft: {
              src: "/library/samples/07.webp",
              alt: "Pizza in a wood-fired oven",
              caption: "Wood oven",
            },
            topRight: {
              src: "/library/samples/09.webp",
              alt: "Round sourdough loaf",
              caption: "Fresh sourdough",
            },
            bottomLeft: {
              src: "/library/samples/04.webp",
              alt: "Two pieces of pistachio baklava",
              caption: "Baklava",
            },
            bottomRight: {
              src: "/library/samples/06.webp",
              alt: "Dining room at night",
              caption: "Dining room",
            },
          }}
        />
      </div>
    </div>
  );
}
