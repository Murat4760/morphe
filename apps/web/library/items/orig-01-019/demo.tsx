"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import ReviewReadMoreClamp from "./component";

const reviewText =
  "The room was calm even when every table was full. The bean stew arrived hot, with crisp bread and a sharp herb salad. Staff explained the allergens clearly, paced the courses well and still found time to pack the extra bread for the walk home.";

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => setExpanded(true), 2200);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [reduced]);

  const stopDemo = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[4%] pt-[3%] text-ink" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      <section className="shelf w-[92cqw] p-[2.2cqw] text-[3.8cqw]" aria-labelledby="review-demo-title">
        <div className="mb-[1.5cqw] flex items-center justify-between gap-[2cqw]">
          <h2 id="review-demo-title" className="display text-[4.8cqw] leading-none">
            Sample review
          </h2>
          <p className="font-mono text-[3cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            4 lines
          </p>
        </div>
        <ReviewReadMoreClamp text={reviewText} lines={4} expanded={expanded} onExpandedChange={setExpanded} />
      </section>
    </div>
  );
}
