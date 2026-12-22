"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import InkFillLinks from "./component";

const links = [
  { href: "#starters", label: "Starters", meta: "8 dishes", note: "from £6" },
  { href: "#wood-fire", label: "Wood fire", meta: "6 dishes", note: "from £14" },
  { href: "#sweets", label: "Sweets", meta: "5 dishes", note: "from £5" },
] as const;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const steps: Array<[number, number | null]> = [
      [500, 0],
      [1500, 1],
      [2500, 2],
      [3700, null],
    ];
    timersRef.current = steps.map(([delay, value]) => window.setTimeout(() => setActiveIndex(value), delay));
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full overflow-hidden bg-ink pb-14 text-paper"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <div className="flex h-full w-full flex-col justify-center px-[7cqw]">
        <h2 className="display text-[7cqw] leading-none">Choose a course</h2>
        <InkFillLinks activeIndex={activeIndex} className="mt-[2.5cqw]" links={links} />
      </div>
    </div>
  );
}
