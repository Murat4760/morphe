"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  MdOutlineCoffee,
  MdOutlineDinnerDining,
  MdOutlineLocalDrink,
  MdOutlineRiceBowl,
} from "react-icons/md";
import { DisclosureCard, type Collection } from "./component";

const stageWidth = 500;
const stageHeight = 375;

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

const collections: Collection[] = [
  {
    id: "mains",
    name: "Mains",
    items: [
      { id: "fish", name: "Baked fish", price: 24, icon: MdOutlineDinnerDining },
      { id: "rice", name: "Mushroom rice", price: 18, icon: MdOutlineRiceBowl },
    ],
  },
  {
    id: "drinks",
    name: "Drinks",
    items: [
      { id: "orangeade", name: "Orangeade", price: 7, icon: MdOutlineLocalDrink },
      { id: "tea", name: "Mint tea", price: 5, icon: MdOutlineCoffee },
    ],
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      rootRef.current?.querySelector<HTMLButtonElement>('[aria-label="Show Mains items"]')?.click();
    }, 450);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .category-grid-demo .theme-injected { align-items: flex-start; }
          .category-grid-demo .w-75 { width: 430px !important; border-radius: 14px !important; }
          .category-grid-demo .text-lg { font-size: 24px !important; line-height: 1.1 !important; }
          .category-grid-demo .text-md { font-size: 21px !important; line-height: 1.1 !important; }
          .category-grid-demo .text-sm { font-size: 18px !important; line-height: 1.15 !important; }
        `}</style>
        <div className="category-grid-demo flex h-full w-full justify-center pt-[16px]">
          <DisclosureCard collections={collections} reducedMotion={reduced ? "user" : "never"} />
        </div>
      </Stage>
    </div>
  );
}
