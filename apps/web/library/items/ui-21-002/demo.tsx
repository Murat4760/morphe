"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  MenuPricing,
  type Frequency,
  type Grind,
  type MenuSection,
} from "./component";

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

const sections: MenuSection[] = [
  {
    numeral: "I",
    title: "Filter coffee",
    items: [
      {
        id: "huila",
        name: "Filter",
        origin: "Seasonal blend · washed",
        notes: "Chocolate, orange, soft spice",
        prices: [115, 210, 390],
      },
    ],
  },
];

const frequencies: Frequency[] = [
  { id: "week", label: "Every week", note: "10% off", discount: 0.1, perMonth: 52 / 12 },
  { id: "month", label: "Every month", note: "menu price", discount: 0, perMonth: 1 },
];

const grinds: Grind[] = [
  { id: "whole", label: "Whole bean", level: 6, whole: true },
  { id: "espresso", label: "Espresso", level: 0 },
  { id: "filter", label: "Filter", level: 3 },
  { id: "press", label: "French press", level: 5 },
];

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .menu-demo-scroll { scrollbar-width: none; }
        .menu-demo-scroll::-webkit-scrollbar { display: none; }
        .menu-demo { padding: 0 !important; background: #e9e0cc !important; }
        .menu-demo .fd-mp-paper { max-width: none !important; padding: 12px 14px !important; outline-offset: -5px !important; }
        .menu-demo .fd-mp-season { display: none !important; }
        .menu-demo .fd-mp-name { margin-top: 2px !important; font-size: 28px !important; line-height: 1 !important; }
        .menu-demo .fd-mp-orn { display: none !important; }
        .menu-demo .fd-mp-line { display: none !important; }
        .menu-demo .fd-mp-body { grid-template-columns: minmax(0, 1fr) 230px !important; gap: 10px !important; margin-top: 4px !important; }
        .menu-demo .fd-mp-sizes { padding-bottom: 3px !important; }
        .menu-demo .fd-mp-sizes span, .menu-demo .fd-mp-p { width: 54px !important; }
        .menu-demo .fd-mp-sizes span { font-size: 12px !important; line-height: 14px !important; }
        .menu-demo .fd-mp-sec { margin-top: 6px !important; }
        .menu-demo .fd-mp-row > .fd-mp-dots { display: none !important; }
        .menu-demo .fd-mp-sec-t { font-size: 13px !important; line-height: 16px !important; }
        .menu-demo .fd-mp-item { padding-top: 6px !important; }
        .menu-demo .fd-mp-iname { font-size: 20px !important; line-height: 23px !important; }
        .menu-demo .fd-mp-p { height: 44px !important; font-size: 20px !important; line-height: 44px !important; }
        .menu-demo .fd-mp-notes { padding-bottom: 6px !important; font-size: 16px !important; line-height: 19px !important; }
        .menu-demo .fd-mp-cur { margin-top: 6px !important; font-size: 14px !important; line-height: 16px !important; }
        .menu-demo .fd-mp-side { gap: 8px !important; padding-left: 10px !important; }
        .menu-demo .fd-mp-fs:first-child { display: none !important; }
        .menu-demo .fd-mp-fs legend { padding-bottom: 3px !important; font-size: 12px !important; line-height: 14px !important; }
        .menu-demo .fd-mp-opt { gap: 8px !important; padding: 3px 0 !important; }
        .menu-demo .fd-mp-ol { font-size: 17px !important; line-height: 20px !important; }
        .menu-demo .fd-mp-on { font-size: 14px !important; line-height: 18px !important; }
        .menu-demo .fd-mp-parts { height: 16px !important; margin-bottom: 5px !important; }
        .menu-demo .fd-mp-grinds { gap: 5px !important; }
        .menu-demo .fd-mp-chip span { padding: 3px 7px !important; font-size: 14px !important; line-height: 17px !important; }
        .menu-demo .fd-mp-scale { margin-top: 3px !important; font-size: 12px !important; line-height: 14px !important; }
        .menu-demo .fd-mp-slip { padding: 8px 12px 0 !important; }
        .menu-demo .fd-mp-slip-h { font-size: 11px !important; line-height: 13px !important; }
        .menu-demo .fd-mp-slip-item { margin-top: 4px !important; font-size: 21px !important; line-height: 23px !important; }
        .menu-demo .fd-mp-slip-meta { font-size: 15px !important; line-height: 18px !important; }
        .menu-demo .fd-mp-slip-row { margin-top: 3px !important; font-size: 16px !important; line-height: 19px !important; }
        .menu-demo .fd-mp-slip-row b { font-size: 20px !important; }
        .menu-demo .fd-mp-slip-sub { margin-top: 1px !important; font-size: 14px !important; }
        .menu-demo .fd-mp-cta, .menu-demo .fd-mp-fine { display: none !important; }
        .menu-demo .fd-mp-fine { margin-top: 6px !important; font-size: 13px !important; line-height: 16px !important; }
      `}</style>
      <div className="flex h-full items-start justify-center px-[10px] pt-[4px]">
        <div className="menu-demo-scroll h-[300px] w-[540px] overflow-y-auto">
          <MenuPricing
            className="menu-demo"
            sections={sections}
            frequencies={frequencies}
            grinds={grinds}
            currencyLabel="Danish kroner"
            house={{
              name: "House coffee",
              line: "Roasted on Tuesdays",
              season: "Coffee menu · Winter",
            }}
          />
        </div>
      </div>
    </Stage>
  );
}
