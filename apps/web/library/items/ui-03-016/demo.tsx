"use client";

import { useEffect, useRef, useState } from "react";
import { AddToCartButton } from "./component";

function useStandaloneReducedMotion(rootRef: React.RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [quantity, setQuantity] = useState(0);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => setQuantity(1), 350),
      window.setTimeout(() => setQuantity(2), 950),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [reduced]);

  if (reduced === null) return <div className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[5cqw] pt-[4cqw]">
      <section className="shelf w-full max-w-[82cqw] p-[4cqw]" aria-label="Dinner order">
        <div className="flex items-start justify-between gap-[4cqw]">
          <div className="min-w-0">
            <p className="font-mono text-[4.2cqw] font-semibold uppercase tracking-[0.08em] text-steel">Tonight</p>
            <h2 className="display mt-[1.8cqw] text-[8cqw] leading-none">Baked hake</h2>
            <p className="mt-[2.2cqw] text-[4.8cqw] leading-snug text-steel">Lemon, tomato and capers</p>
            <p className="mt-[1cqw] text-[4.2cqw] text-steel">Fish · £19</p>
          </div>
          <div className="shrink-0 pt-[1cqw] text-[4.5cqw]">
            <AddToCartButton
              defaultQuantity={quantity}
              quantity={quantity}
              max={4}
              name="baked hake"
              onQuantityChange={setQuantity}
              className="scale-[1.25] origin-right"
            />
          </div>
        </div>
        <div className="mt-[5cqw] flex items-center justify-between border-t border-rail pt-[3.5cqw] text-[4.2cqw] text-steel">
          <span>Dinner 18:00 to 22:00</span>
          <span className="font-semibold text-ink">Our kitchen</span>
        </div>
      </section>
      </div>
    </div>
  );
}
