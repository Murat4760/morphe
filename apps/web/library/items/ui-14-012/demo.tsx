"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import RevealImageList, { type RevealImageItem } from "./component";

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

const items: RevealImageItem[] = [
  {
    text: "Sweet finish",
    images: [
      { src: "/library/samples/04.webp", alt: "Pistachio baklava on a white plate", width: 1200, height: 900 },
      { src: "/library/samples/05.webp", alt: "Turkish tea in a small glass", width: 1200, height: 900 },
    ],
  },
  {
    text: "Main table",
    images: [
      { src: "/library/samples/01.webp", alt: "Shared grilled dishes, salad, bread and meze", width: 1200, height: 900 },
      { src: "/library/samples/02.webp", alt: "Baked fish with lemon and tomato", width: 1200, height: 900 },
    ],
  },
];

function PairedDemo({ reduced }: { reduced: boolean }) {
  const timersRef = useRef<number[]>([]);
  const [active, setActive] = useState<number | null>(reduced ? 0 : null);

  const stopDemo = useCallback(() => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (reduced) return undefined;
    const timers = [
      window.setTimeout(() => setActive(0), 350),
      window.setTimeout(() => setActive(1), 2100),
      window.setTimeout(() => setActive(0), 3900),
    ];
    timersRef.current = timers;
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
      if (timersRef.current === timers) timersRef.current = [];
    };
  }, [reduced]);

  const handleActiveChange = (index: number | null) => {
    stopDemo();
    setActive(index);
  };

  return (
    <div className="flex h-full w-full flex-col bg-paper text-ink" onPointerDown={stopDemo} onKeyDown={stopDemo}>
      <RevealImageList
        title="Pair it"
        items={items}
        activeIndex={active}
        onActiveChange={handleActiveChange}
        reducedMotion={reduced}
      />
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container h-full w-full">
      {reduced !== null ? <PairedDemo reduced={reduced} /> : null}
    </div>
  );
}
