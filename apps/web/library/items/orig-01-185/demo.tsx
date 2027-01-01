"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import HangingMenuStrips, { type HangingMenuStripItem } from "./component";

const dishes: HangingMenuStripItem[] = [
  { name: "Hearth bread", price: "£4", detail: "with whipped butter" },
  { name: "Charred leeks", price: "£7", detail: "with almond dressing" },
  { name: "Slow lamb", price: "£14", detail: "with flatbread and herbs" },
  { name: "Rice pudding", price: "£6", detail: "with roasted figs" },
];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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
  const reduced = useStandaloneReducedMotion(rootRef);
  const touched = useRef(false);
  const [active, setActive] = useState<number | null>(0);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setInterval(() => {
      if (touched.current) return;
      setActive((current) => (current === null ? 0 : (current + 1) % dishes.length));
    }, 1350);
    return () => window.clearInterval(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden bg-paper">
      <HangingMenuStrips
        items={dishes}
        activeIndex={reduced === false ? active : null}
        onActiveChange={(index) => {
          touched.current = true;
          setActive(index);
        }}
      />
    </div>
  );
}
