"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import CateringComparison from "./component";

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

const columns = [
  { name: "Small table" },
  { name: "Feast", note: "Most booked", highlighted: true },
];

const sections = [
  {
    title: "Party",
    rows: [
      { label: "Guests", values: ["Up to 12", "Up to 30"] },
      { label: "Price", values: ["£240", "£520"] },
      { label: "Delivery", values: ["Included", "Included"] },
    ],
  },
  {
    title: "Included",
    rows: [
      { label: "Wood-fired mains", values: [true, true] },
      { label: "Service staff", values: [false, true] },
    ],
  },
];

export default function Demo() {
  return (
    <Stage>
      <div className="catering-demo h-full w-full">
        <style>{`
          .catering-demo [role="region"] { height: 100%; border-radius: 10px; }
          .catering-demo table { font-size: 22px; line-height: 1.12; }
          .catering-demo caption { padding: 8px 14px 4px; font-size: 30px; font-weight: 700; line-height: 1; }
          .catering-demo thead td, .catering-demo thead th { padding: 5px 9px; font-size: 20px; line-height: 1.05; }
          .catering-demo thead span { margin-top: 3px; font-size: 14px; line-height: 1; }
          .catering-demo tbody tr:first-child th { padding: 3px 9px; font-size: 17px; line-height: 1; }
          .catering-demo tbody th, .catering-demo tbody td { padding: 4px 9px; }
          .catering-demo tbody svg { width: 24px; height: 24px; }
        `}</style>
        <CateringComparison caption="Compare catering" columns={columns} sections={sections} />
      </div>
    </Stage>
  );
}
