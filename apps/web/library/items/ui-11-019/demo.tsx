"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import { NumberTicker } from "./component";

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

const stats = [
  { value: 4.8, places: 1, label: "average rating" },
  { value: 96, places: 0, label: "would return", suffix: "%" },
];

const format = (value: number, places: number) =>
  Intl.NumberFormat("en-US", {
    minimumFractionDigits: places,
    maximumFractionDigits: places,
  }).format(value);

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      {reducedFrame !== null && (
        <div className="flex h-full w-full flex-col items-center gap-[3cqw] px-[6cqw] pt-[8cqw]">
          <div className="text-center">
            {reducedFrame ? (
              <span className="display inline-block tracking-wider tabular-nums text-[13cqw] leading-none text-ink">{format(12480, 0)}</span>
            ) : (
              <NumberTicker
                value={12480}
                delay={0.1}
                className="display text-[13cqw] leading-none text-ink"
              />
            )}
            <p className="mt-[1cqw] text-[5cqw] font-semibold leading-tight text-steel">plates served this year</p>
          </div>
          <div className="grid w-full grid-cols-2 gap-[4cqw]">
            {stats.map((stat) => (
              <div key={stat.label} className="shelf px-[3cqw] py-[1.5cqw] text-center">
                <div className="display text-[8cqw] leading-none">
                  {reducedFrame ? (
                    <span className="inline-block tracking-wider tabular-nums text-ink">{format(stat.value, stat.places)}</span>
                  ) : (
                    <NumberTicker
                      value={stat.value}
                      decimalPlaces={stat.places}
                      delay={0.3}
                      className="text-ink"
                    />
                  )}
                  {stat.suffix}
                </div>
                <p className="mt-[1cqw] text-[5cqw] leading-tight text-steel">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
