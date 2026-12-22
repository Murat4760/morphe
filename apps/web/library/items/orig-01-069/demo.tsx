"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import SeasonalProduceWheel, { type ProduceMonth } from "./component";

const months: ProduceMonth[] = [
  { name: "January", short: "Jan", produce: ["Citrus", "leeks", "cabbage"] },
  { name: "February", short: "Feb", produce: ["Citrus", "chicory", "celeriac"] },
  { name: "March", short: "Mar", produce: ["Artichokes", "spring onions", "peas"] },
  { name: "April", short: "Apr", produce: ["Broad beans", "asparagus", "herbs"] },
  { name: "May", short: "May", produce: ["Cherries", "courgettes", "dill"] },
  { name: "June", short: "Jun", produce: ["Tomatoes", "apricots", "green beans"] },
  { name: "July", short: "Jul", produce: ["Peppers", "peaches", "aubergine"] },
  { name: "August", short: "Aug", produce: ["Figs", "melon", "sweetcorn"] },
  { name: "September", short: "Sep", produce: ["Grapes", "mushrooms", "beans"] },
  { name: "October", short: "Oct", produce: ["Pumpkin", "chestnuts", "quince"] },
  { name: "November", short: "Nov", produce: ["Quince", "beetroot", "clementines"] },
  { name: "December", short: "Dec", produce: ["Clementines", "black kale", "apples"] },
];

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  const reduced = usePreviewReducedMotion(rootRef);
  const current = useMemo(() => new Date().getMonth(), []);
  const [selected, setSelected] = useState(current);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!interacted.current) setSelected((current + 2) % 12);
    }, 680);
    return () => window.clearTimeout(timer);
  }, [current, reduced]);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <SeasonalProduceWheel
        months={months}
        currentMonth={current}
        selectedMonth={selected}
        onSelect={(index) => {
          interacted.current = true;
          setSelected(index);
        }}
      />
    </div>
  );
}
