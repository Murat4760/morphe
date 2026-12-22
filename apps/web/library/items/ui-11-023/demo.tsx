"use client";

import { useEffect, useRef, useState } from "react";

import { OrbitingCircles } from "./component";

const dishes = [
  ["01", "Mezze table"],
  ["03", "Adana kebab"],
  ["04", "Pistachio baklava"],
  ["08", "Chickpea salad"],
  ["09", "Sourdough loaf"],
];

export default function Demo() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 640, h: 480 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const radius = size.h * 0.3;
  const icon = size.h * 0.17;

  return (
    <div
      ref={ref}
      className="@container relative h-full w-full overflow-hidden bg-paper text-ink"
    >
      <div className="absolute inset-x-0 top-0 h-[84%]">
        <div className="absolute left-1/2 top-1/2 flex size-[26cqw] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ink text-center">
          <span className="display text-[4.8cqw] leading-tight text-paper">Tonight&apos;s<br />menu</span>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <OrbitingCircles radius={radius} iconSize={icon} duration={24} className="border-2 border-white">
            {dishes.map(([n, alt]) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={n} src={`/library/samples/${n}.webp`} alt={alt} className="size-full rounded-full object-cover" />
            ))}
          </OrbitingCircles>
        </div>
      </div>
    </div>
  );
}
