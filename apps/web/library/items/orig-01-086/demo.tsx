"use client";

import { useEffect, useRef, useState } from "react";
import MinimumOrderBar, { type MinimumOrderDish } from "./component";

const dishes: MinimumOrderDish[] = [
  { id: "chicken", name: "Chicken plate", price: 13.5 },
  { id: "soup", name: "Bean soup", price: 6.5 },
  { id: "bread", name: "Flatbread", price: 3.5 },
  { id: "cake", name: "Honey cake", price: 5 },
];

function usePreviewMotion(rootRef: React.RefObject<HTMLDivElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionAllowed = usePreviewMotion(rootRef);
  const [addedIds, setAddedIds] = useState(["chicken"]);

  useEffect(() => {
    if (!motionAllowed) return undefined;
    const timers = [
      window.setTimeout(() => setAddedIds((current) => (current.includes("bread") ? current : [...current, "bread"])), 680),
      window.setTimeout(() => setAddedIds((current) => (current.includes("cake") ? current : [...current, "cake"])), 2180),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [motionAllowed]);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden p-[1.5%] pb-[56px]">
      <MinimumOrderBar minimum={20} dishes={dishes} addedIds={addedIds} onAddedIdsChange={setAddedIds} />
    </div>
  );
}
