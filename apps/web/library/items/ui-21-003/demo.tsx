"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { PhotoSleeves } from "./component";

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
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-[#ececec] text-slate-950">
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

const albums = [
  {
    name: "Dishes",
    images: [
      { src: "/library/samples/02.webp", alt: "Baked fish with lemon, tomato and red onion" },
      { src: "/library/samples/08.webp", alt: "Salad bowl with avocado, chickpeas and sweet potato" },
      { src: "/library/samples/12.webp", alt: "Sliced grilled steak with asparagus and carrots" },
    ],
  },
  {
    name: "Room",
    images: [
      { src: "/library/samples/06.webp", alt: "Candlelit dining room with round tables and orchids" },
      { src: "/library/samples/07.webp", alt: "Pizza baking in a wood-fired oven" },
      { src: "/library/samples/10.webp", alt: "Amber cocktail with orange peel on a bar counter" },
    ],
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      rootRef.current?.querySelector<HTMLButtonElement>(".fd-ps-sleeve")?.click();
    }, 450);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <div className="flex justify-center pt-[4px]">
          <PhotoSleeves albums={albums} photoWidth={48} aria-label="Restaurant photo albums" />
        </div>
      </Stage>
    </div>
  );
}
