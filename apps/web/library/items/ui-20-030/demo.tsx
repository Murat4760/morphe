"use client";

import { useEffect, useRef, useState } from "react";
import DeliveryChoiceRows, { type DeliveryChoice } from "./component";

const choices: DeliveryChoice[] = [
  { id: "standard", label: "Standard, 35 to 45 min", price: "Free" },
  { id: "priority", label: "Priority, 20 to 30 min", price: "£1.90" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [choice, setChoice] = useState("standard");

  useEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced && !root?.closest("[data-preview-item]")) return undefined;
    const timers = [
      window.setTimeout(() => setChoice("priority"), 800),
      window.setTimeout(() => setChoice("standard"), 3900),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  return (
    <div ref={rootRef} className="@container flex h-full w-full justify-center overflow-hidden bg-paper text-ink">
      <div className="flex h-[calc(100%-56px)] w-full items-center justify-center px-[6cqw]">
        <div className="w-[86cqw]">
          <style>{`
            .delivery-demo fieldset > div + div { margin-top: 2cqw; }
            .delivery-demo label { min-height: max(44px, 10.5cqw); gap: 2.5cqw; padding: 1.8cqw 2.4cqw; border-radius: 1.4cqw; }
            .delivery-demo label p { font-size: 3.35cqw; line-height: 1.15; }
            .delivery-demo label p + p { margin-top: .5cqw; font-size: 3.65cqw; font-weight: 700; line-height: 1.1; }
            .delivery-demo input { width: max(20px, 4.5cqw); height: max(20px, 4.5cqw); }
          `}</style>
          <div className="delivery-demo">
            <DeliveryChoiceRows
              legend="Delivery speed"
              options={choices}
              value={choice}
              onValueChange={setChoice}
            />
          </div>
          <p className="mt-[2.2cqw] text-[3cqw] leading-snug text-steel">
            Kitchen open 12:00 to 22:00 · 000 000 0000
          </p>
        </div>
      </div>
    </div>
  );
}
