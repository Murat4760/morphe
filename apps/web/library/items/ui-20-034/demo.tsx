"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import CountedCategoryTabs, { type CountedCategoryTab } from "./component";

const stageWidth = 560;
const stageHeight = 308;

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

function DishPanel(name: string, price: string, note: string) {
  return (
    <>
      <p className="dish-line"><span>{name}</span><span>{price}</span></p>
      <p className="dish-note">{note}</p>
    </>
  );
}

const tabs: CountedCategoryTab[] = [
  { label: "Starters", count: 4, content: DishPanel("Leek soup", "£7", "Potato, thyme and brown bread.") },
  { label: "Mains", count: 7, content: DishPanel("Baked fish", "£16", "Lemon, tomato and potatoes.") },
  { label: "Desserts", count: 3, content: DishPanel("Rice pudding", "£6", "Vanilla and toasted almonds.") },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => setActiveIndex(1), 700);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .counted-tabs-demo [role="tab"] { min-height: 56px; gap: 10px; padding: 12px 4px; font-size: 26px; line-height: 1.05; }
          .counted-tabs-demo [role="tab"] > span { padding: 4px 10px; font-size: 18px; line-height: 1; }
          .counted-tabs-demo [role="tabpanel"] { margin-top: 20px; }
          .counted-tabs-demo .dish-line { display: flex; justify-content: space-between; gap: 24px; margin: 0; color: #111827; font-size: 28px; font-weight: 650; line-height: 1.1; }
          .counted-tabs-demo .dish-note { margin: 8px 0 0; font-size: 21px; line-height: 1.2; }
        `}</style>
        <div className="flex h-full items-center justify-center px-[18px]">
          <CountedCategoryTabs
            activeIndex={activeIndex}
            className="counted-tabs-demo w-full"
            onActiveIndexChange={setActiveIndex}
            tabListLabel="Menu sections"
            tabs={tabs}
          />
        </div>
      </Stage>
    </div>
  );
}
