"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import CateringBoxLid, { type CateringBoxSize } from "./component";

const sizes: CateringBoxSize[] = [
  {
    id: "small",
    label: "Small",
    feeds: 6,
    price: "£24",
    columns: 2,
    width: 42,
    depth: 15,
    compartments: [
      { id: "bread", label: "Bread", contents: ["rolls"] },
      { id: "salad", label: "Salad", contents: ["herb salad"] },
    ],
  },
  {
    id: "regular",
    label: "Regular",
    feeds: 12,
    price: "£42",
    columns: 2,
    width: 51,
    depth: 17,
    compartments: [
      { id: "bread", label: "Bread", contents: ["rolls"] },
      { id: "salad", label: "Salad", contents: ["herb salad"] },
      { id: "mains", label: "Mains", contents: ["chicken rice"] },
      { id: "sweet", label: "Sweet", contents: ["baklava"] },
    ],
  },
  {
    id: "large",
    label: "Large",
    feeds: 18,
    price: "£68",
    columns: 3,
    width: 60,
    depth: 19,
    compartments: [
      { id: "bread", label: "Bread", contents: ["rolls"] },
      { id: "salad", label: "Salad", contents: ["herb salad"] },
      { id: "mains", label: "Mains", contents: ["chicken rice"] },
      { id: "sweet", label: "Sweet", contents: ["baklava"] },
      { id: "fruit", label: "Fruit", contents: ["orange slices"] },
      { id: "drinks", label: "Drinks", contents: ["iced tea"] },
    ],
  },
];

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
  const [size, setSize] = useState("regular");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (reduced === null) return undefined;
    timerRef.current = window.setTimeout(() => setOpen(true), reduced ? 0 : 620);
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
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden pb-[19%]"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <CateringBoxLid
        sizes={sizes}
        selectedId={size}
        onSelectedIdChange={(id) => {
          stopDemo();
          setSize(id);
        }}
        open={open}
        onOpenChange={(next) => {
          stopDemo();
          setOpen(next);
        }}
      />
    </div>
  );
}
