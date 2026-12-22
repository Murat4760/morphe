"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import { InfiniteSlider } from "./component";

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

const rowA = [
  ["01", "Mezze"],
  ["03", "Kebab"],
  ["04", "Baklava"],
  ["08", "Salad"],
];
const rowB = [
  ["02", "Fish"],
  ["07", "Pizza"],
  ["09", "Sourdough"],
  ["12", "Steak"],
];

function Row({ items }: { items: string[][] }) {
  return items.map(([n, label]) => (
    <figure key={n} className="relative h-[18cqw] w-[28cqw] shrink-0 overflow-hidden rounded-[2cqw]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/library/samples/${n}.webp`} alt={label} className="size-full object-cover" />
      <figcaption className="absolute bottom-[1.5cqw] left-[1.5cqw] rounded-[1cqw] bg-ink px-[1.8cqw] py-[0.8cqw] text-[4.2cqw] font-semibold whitespace-nowrap leading-tight text-paper">
        {label}
      </figcaption>
    </figure>
  ));
}

function StillRow({ items }: { items: string[][] }) {
  return (
    <div className="flex gap-3 overflow-hidden">
      <Row items={items} />
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      {reducedFrame !== null && (
        <div className="flex h-full w-full flex-col gap-[3cqw] pt-[2.5cqw]">
          <h2 className="display px-[6cqw] text-[7cqw]">Today&apos;s plates</h2>
          {reducedFrame ? (
            <>
              <StillRow items={rowA} />
              <StillRow items={rowB} />
            </>
          ) : (
            <>
              <InfiniteSlider gap={12} speed={45} speedOnHover={15}>
                <Row items={rowA} />
              </InfiniteSlider>
              <InfiniteSlider gap={12} speed={45} reverse>
                <Row items={rowB} />
              </InfiniteSlider>
            </>
          )}
        </div>
      )}
    </div>
  );
}
