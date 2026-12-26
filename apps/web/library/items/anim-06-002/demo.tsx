"use client";

import { useEffect, useRef, useState } from "react";
import { Beer, Bread, Burger, Coffee, Cupcake, IceCream, Pizza, Salad, Wine } from "./component";

type IconComponent = typeof Pizza;

const sections: Array<[string, string, IconComponent]> = [
  ["Bread", "baked morning", Bread],
  ["Salads", "leaves and grains", Salad],
  ["Burgers", "flat grill", Burger],
  ["Pizza", "wood fired", Pizza],
  ["Coffee", "after dinner", Coffee],
  ["Beer", "cold bottles", Beer],
  ["Wine", "by the glass", Wine],
  ["Ice cream", "churned", IceCream],
  ["Cakes", "small slices", Cupcake],
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const animated = still === false;

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper p-[2%] pb-[20%] text-ink">
      <section className="grid h-full grid-cols-3 grid-rows-3 overflow-hidden rounded-[2cqw] border border-rail bg-white" aria-label="Menu sections">
        {sections.map(([label, note, Icon], index) => (
          <div
            key={label}
            className={`flex min-w-0 flex-col items-center justify-center gap-[0.4cqw] border-rail px-[0.7cqw] text-center ${
              index % 3 !== 2 ? "border-r" : ""
            } ${index < 6 ? "border-b" : ""}`}
          >
            <span className="flex items-center gap-[1.1cqw] font-semibold leading-none">
              <Icon animated={animated} lively="draw" trigger="loop" size="5.6cqw" className="shrink-0" />
              <span className="text-[3.55cqw]">{label}</span>
            </span>
            <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-[2.75cqw] leading-none text-steel">
              {note}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}
