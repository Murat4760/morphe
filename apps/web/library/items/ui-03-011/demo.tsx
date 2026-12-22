"use client";

import { useEffect, useRef, useState } from "react";
import SmoothDrawer from "./component";

const items = [
  { id: "tasting", name: "Tasting menu", detail: "Five courses · 2 guests", price: 130 },
  { id: "bread", name: "Warm bread", detail: "Whipped butter", price: 6 },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [standalone, setStandalone] = useState<boolean | null>(null);

  useEffect(() => {
    setStandalone(Boolean(rootRef.current && !rootRef.current.closest("[data-preview-item]")));
  }, []);

  return (
    <div ref={rootRef} className="@container drawer-demo relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-0 bottom-16 top-0 flex flex-col items-center px-[5cqw] pt-[4cqw]">
        <h2 className="display max-w-[13ch] text-center text-[6.2cqw] leading-none">Dinner, ready when you are</h2>
        <div className="drawer-trigger mt-[2.5cqw]">
          {container && standalone !== null ? (
            <SmoothDrawer
              compact
              container={container}
              bottomOffset={64}
              contentClassName="max-w-none"
              defaultExpanded
              showDelivery={false}
              showSummary={false}
              currency="GBP"
              defaultOpen={standalone}
              description="2 dishes · ready when you sit down"
              items={items}
              taxRate={0}
              title="Pre-order for table 12"
              triggerLabel="Review pre-order"
              confirmLabel="Add to booking"
            />
          ) : null}
        </div>
      </div>
      <div ref={setContainer} className="pointer-events-none absolute inset-0 [&_[data-vaul-drawer]]:pointer-events-auto [&_[data-vaul-overlay]]:pointer-events-auto" style={{ transform: "translateZ(0)" }} />
    </div>
  );
}