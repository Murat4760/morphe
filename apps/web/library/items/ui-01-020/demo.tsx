"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { TextMorph } from "./component";

const dishes = ["Baked sea bass", "Mushroom pilaf", "Citrus salad", "Pistachio baklava"];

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
  const reduced = useStandaloneReducedMotion(rootRef);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const first = window.setTimeout(() => setIndex(1), 500);
    const interval = window.setInterval(() => setIndex((current) => (current + 1) % dishes.length), 3200);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [reduced]);

  const text = reduced ? dishes[0] : dishes[index];

  return (
    <div ref={rootRef} className="@container flex h-full w-full flex-col items-center justify-center overflow-hidden bg-paper px-[6%] pb-[8%] text-center text-ink">
      <TextMorph as="p" className="display max-w-full whitespace-nowrap text-[7.4cqw] leading-none">
        {text}
      </TextMorph>
      <p className="mt-[2.5cqw] text-[4cqw] leading-snug text-steel">Served from 18:00 · £9 to £18</p>
    </div>
  );
}
