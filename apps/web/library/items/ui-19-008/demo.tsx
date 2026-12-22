"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import TwoEndedPriceRange, { type PriceRangeValue } from "./component";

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

const startValue: PriceRangeValue = [14, 36];
const endValue: PriceRangeValue = [22, 44];
const ease = (value: number) => 1 - ((1 - value) ** 3);

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [value, setValue] = useState<PriceRangeValue>(startValue);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const root = rootRef.current;
    let raf = 0;
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
    const timer = window.setTimeout(() => {
      const started = performance.now();
      const tick = (now: number) => {
        if (cancelled) return;
        const progress = Math.min(1, (now - started) / 700);
        const mix = ease(progress);
        setValue([
          Math.round(startValue[0] + (endValue[0] - startValue[0]) * mix),
          Math.round(startValue[1] + (endValue[1] - startValue[1]) * mix),
        ]);
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, 450);
    root?.addEventListener("pointerdown", cancel, { once: true });
    root?.addEventListener("keydown", cancel, { once: true });
    return () => {
      window.clearTimeout(timer);
      cancel();
      root?.removeEventListener("pointerdown", cancel);
      root?.removeEventListener("keydown", cancel);
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <style>{`
        .price-demo {
          width: 86cqw;
          padding: 3.5cqw;
        }
        .price-demo label,
        .price-demo output {
          font-size: 4.4cqw;
          line-height: 1.15;
        }
        .price-demo [data-slot="slider"] {
          margin-top: 3cqw;
          height: 8cqw;
        }
        .price-demo [data-slot="slider-track"] {
          height: 1.7cqw;
        }
        .price-demo [data-slot="slider-thumb"] {
          width: 5.8cqw;
          height: 5.8cqw;
          position: absolute;
        }
        .price-demo [data-slot="slider-thumb"]::after {
          content: "";
          position: absolute;
          inset: -4cqw;
          border-radius: 999px;
        }
      `}</style>
      <div className="flex h-[55cqw] flex-col items-center justify-center gap-[3cqw]">
        <div className="price-demo shelf">
          <TwoEndedPriceRange
            currency="GBP"
            label="Price per main"
            max={60}
            min={8}
            onValueChange={setValue}
            value={value}
          />
        </div>
      </div>
    </div>
  );
}
