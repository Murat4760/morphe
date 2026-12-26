"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { HeroProductStage, type StageEdition } from "./component";

const stageWidth = 900;
const stageHeight = 675;

const drinks: StageEdition[] = [
  {
    id: "amber", name: "Amber highball", family: "Orange, tea, soda", swatch: "#C98236", tint: "#C98236",
    src: "/library/samples/10.webp", alt: "Amber highball and other drinks on the bar",
    notes: { top: "Orange oil", heart: "Black tea", base: "Dry soda" },
    conc: 12, sillage: 4, volume: 180, price: 11, batch: "Served over one large cube",
  },
  {
    id: "tea", name: "Tea service", family: "Black tea, mint", swatch: "#8E4F32", tint: "#9B5A38",
    src: "/library/samples/05.webp", alt: "Turkish tea glasses on a patterned tablecloth",
    notes: { top: "First steep", heart: "Mint leaf", base: "Warm sugar" },
    conc: 8, sillage: 2, volume: 120, price: 5, batch: "Poured at the table",
  },
  {
    id: "spritz", name: "Table spritz", family: "Bitter orange, ice", swatch: "#D47B34", tint: "#C8682D",
    src: "/library/samples/11.webp", alt: "An orange spritz beside small plates",
    notes: { top: "Bitter orange", heart: "Cold soda", base: "Lemon peel" },
    conc: 15, sillage: 5, volume: 160, price: 12, batch: "Built for the first plate",
  },
];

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
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-[#0c0a08] text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>{children}</div>
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>({ x: 50, y: 46 });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const points: Array<[number, { x: number; y: number }]> = [
      [250, { x: 68, y: 32 }],
      [1050, { x: 34, y: 58 }],
      [2100, { x: 58, y: 42 }],
      [3200, { x: 50, y: 46 }],
    ];
    const timers = points.map(([delay, point]) => window.setTimeout(() => setPointer(point), delay));
    const stop = () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      setPointer(null);
    };
    root.addEventListener("pointermove", stop, { once: true });
    root.addEventListener("pointerdown", stop, { once: true });
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      root.removeEventListener("pointermove", stop);
      root.removeEventListener("pointerdown", stop);
    };
  }, []);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .drink-stage-wrap .fd-pst { height: 480px; padding: 0 24px 0; }
          .drink-stage-wrap .fd-pst-grid { grid-template-columns: minmax(0,.88fr) minmax(0,1.1fr) minmax(0,.9fr); gap: 8px 26px; height: 480px; padding-top: 16px; }
          .drink-stage-wrap .fd-pst-notes, .drink-stage-wrap .fd-pst-specs { display: none; }
          .drink-stage-wrap .fd-pst-name { font-size: 56px; }
          .drink-stage-wrap .fd-pst-house { font-size: 24px; }
          .drink-stage-wrap .fd-pst-family { margin-top: 10px; font-size: 22px; }
          .drink-stage-wrap .fd-pst-stage { min-height: 0; }
          .drink-stage-wrap .fd-pst-photo { width: min(100%, 320px); }
          .drink-stage-wrap .fd-pst-backdrop { font-size: 126px; }
          .drink-stage-wrap .fd-pst-side { gap: 14px; padding-bottom: 0; }
          .drink-stage-wrap .fd-pst-label { font-size: 14px; }
          .drink-stage-wrap .fd-pst-sw { min-height: 0; padding: 6px 0; font-size: 22px; line-height: 1.1; }
          .drink-stage-wrap .fd-pst-dot { width: 24px; height: 24px; }
          .drink-stage-wrap .fd-pst-buy { grid-template-columns: 1fr; }
          .drink-stage-wrap .fd-pst-price { font-size: 44px; }
          .drink-stage-wrap .fd-pst-cta { height: 48px; font-size: 18px; }
          .drink-stage-wrap .fd-pst-batch { font-size: 14px; }
        `}</style>
        <div className="drink-stage-wrap h-full">
          <HeroProductStage
            house="Bar menu"
            editions={drinks}
            defaultEdition="amber"
            currency="£"
            demoPointer={pointer}
          />
        </div>
      </Stage>
    </div>
  );
}
