"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import IntervalFrameGrid, { type IntervalFrame } from "./component";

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

const image = (time: number, src: string, alt: string): IntervalFrame => ({
  time,
  src,
  alt,
  width: 1200,
  height: 900,
});

const frames: IntervalFrame[] = [
  image(0, "/library/samples/06.webp", "Dining room at night"),
  image(1, "/library/samples/09.webp", "Round sourdough loaf"),
  image(2, "/library/samples/07.webp", "Pizza in a wood-fired oven"),
  image(3, "/library/samples/03.webp", "Adana kebab with rice"),
  image(4, "/library/samples/11.webp", "Small plated starter"),
  image(5, "/library/samples/12.webp", "Sliced steak with asparagus"),
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [interval, setInterval] = useState(2);
  const [coverTime, setCoverTime] = useState(4);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timersRef.current = [
      window.setTimeout(() => setInterval(1), 700),
      window.setTimeout(() => setCoverTime(5), 1050),
    ];
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopAutoDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[2%] pt-[1%] text-ink"
      onKeyDown={stopAutoDemo}
      onPointerDown={stopAutoDemo}
    >
      <div className="w-[94cqw] text-[4cqw]">
        <IntervalFrameGrid
          title="Promo frames"
          frames={frames}
          interval={interval}
          coverTime={coverTime}
          onIntervalChange={setInterval}
          onCoverTimeChange={setCoverTime}
        />
      </div>
    </div>
  );
}
