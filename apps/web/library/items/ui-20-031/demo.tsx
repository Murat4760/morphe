"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import GroupedPickupSelector, { type PickupSelectGroup } from "./component";

const stageWidth = 560;
const stageHeight = 420;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = outer.current;
    if (!element) return undefined;
    const update = () => setScale(Math.max(0.1, element.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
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

const groups: PickupSelectGroup[] = [
  {
    label: "North side",
    options: [
      { value: "north-market", label: "North market entrance" },
      { value: "library-steps", label: "Old library steps" },
    ],
  },
  {
    label: "South side",
    options: [
      { value: "station-kiosk", label: "South station kiosk" },
      { value: "garden-gate", label: "Garden gate" },
    ],
  },
];

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .pickup-demo-card label > span { display: block; font-size: 26px; line-height: 1.1; color: #14181a; }
        .pickup-demo-card select { margin-top: 10px; min-height: 88px; border-width: 2px; border-color: #14181a; border-radius: 10px; padding: 0 18px; font-size: 30px; line-height: 1.1; color: #14181a; background: #ffffff; }
      `}</style>
      <div className="pickup-demo-card shelf absolute left-[20px] top-[12px] w-[520px] p-[20px]">
        <h2 className="display text-[38px] leading-none">Choose a pickup point</h2>
        <div className="mt-[14px]">
          <GroupedPickupSelector
            label="Pickup point"
            groups={groups}
            name="pickup-point"
            autoComplete="off"
            defaultValue="north-market"
          />
        </div>
        <p className="mt-[12px] text-[22px] leading-tight text-steel">
          Open today 12:00–22:00 · Call 000 000 0000
        </p>
      </div>
    </Stage>
  );
}
