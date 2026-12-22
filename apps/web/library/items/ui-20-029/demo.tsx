"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import DisclosureFilters from "./component";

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
    const timer = window.setTimeout(() => {
      rootRef.current?.querySelector<HTMLInputElement>('[data-filter-option] input')?.click();
    }, 550);
    return () => window.clearTimeout(timer);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="filter-demo-frame @container relative h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .filter-demo {
          display: block;
        }
        .filter-demo > * + * {
          margin-top: 0.8cqw !important;
        }
        .filter-demo [data-filter-section] {
          border-radius: 1.5cqw !important;
        }
        .filter-demo summary {
          padding: 1.1cqw 2cqw !important;
        }
        .filter-demo summary > span:first-child {
          font-size: 3.7cqw !important;
          line-height: 1.15 !important;
        }
        .filter-demo summary svg {
          width: 3.2cqw !important;
          height: 3.2cqw !important;
        }
        .filter-demo [data-filter-count],
        .filter-demo [data-filter-price-copy] {
          font-size: 3.15cqw !important;
          line-height: 1.1 !important;
        }
        .filter-demo [data-filter-reset] {
          min-height: 5cqw !important;
          padding: 0.4cqw 1cqw !important;
          font-size: 3.15cqw !important;
          line-height: 1.1 !important;
        }
        .filter-demo [data-filter-count] {
          margin: 0.8cqw 0 !important;
        }
        .filter-demo [data-filter-section] > div > div:first-child {
          padding: 0.5cqw 2cqw !important;
        }
        .filter-demo fieldset,
        .filter-demo [data-filter-section="price"] > div > div:last-child {
          padding: 1.2cqw 2cqw !important;
        }
        .filter-demo fieldset > div {
          gap: 0.5cqw !important;
        }
        .filter-demo [data-filter-option] {
          min-height: 5.2cqw !important;
          gap: 1.3cqw !important;
        }
        .filter-demo [data-filter-option] input {
          width: 3.6cqw !important;
          height: 3.6cqw !important;
        }
        .filter-demo [data-filter-option] span,
        .filter-demo label > span {
          font-size: 3.35cqw !important;
          line-height: 1.1 !important;
        }
        .filter-demo input[type="number"] {
          min-height: 6.5cqw !important;
          margin-top: 0.4cqw !important;
          font-size: 3.3cqw !important;
        }
        .filter-demo [data-filter-section="price"] > div > div:last-child {
          gap: 1.2cqw !important;
        }
      `}</style>
      <div className="absolute inset-x-0 bottom-16 top-0 flex flex-col items-center justify-center px-[6cqw]">
        <h2 className="display mb-[1.2cqw] text-center text-[5.8cqw] leading-none">Lunch menu</h2>
        <DisclosureFilters
          availabilityTitle="Availability"
          options={[
            { id: "available-today", label: "Available today" },
            { id: "vegetarian", label: "Vegetarian" },
          ]}
          priceTitle="Price"
          minPrice={0}
          maxPrice={24}
          defaultOpen="availability"
          className="filter-demo w-[76cqw]"
        />
      </div>
    </div>
  );
}
