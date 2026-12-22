"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselNavigation } from "./component";

const plates = [
  ["01", "Mezze for two", "Mezze, bread and stew"],
  ["02", "Lemon fish", "Baked fish with lemon and tomato"],
  ["03", "Lamb kebab", "Grilled lamb kebab with rice"],
];

export default function Demo() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (manual || reduced) return;
    const timer = window.setTimeout(() => setIndex(1), 950);
    return () => window.clearTimeout(timer);
  }, [manual, reduced]);

  return (
    <div
      className="@container h-full w-full bg-paper p-[4%]"
      onFocus={() => setManual(true)}
      onPointerDown={() => setManual(true)}
    >
      <Carousel index={index} onIndexChange={setIndex} className="overflow-hidden rounded-card">
        <CarouselContent transition={{ duration: reduced ? 0 : 0.42, ease: "easeInOut" }}>
          {plates.map(([photo, name, alt], i) => (
            <CarouselItem key={photo}>
              <figure className="relative h-[54cqw]" aria-hidden={i !== index}>
                {/* eslint-disable-next-line @next/next/no-img-element -- Portable local sample. */}
                <img src={`/library/samples/${photo}.webp`} alt={alt} draggable={false}
                  className="h-full w-full object-cover" />
                <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-ink/90 px-[5%] py-[2%] text-[5.5cqw] font-semibold text-white">
                  {name}
                  <span className="font-mono text-[5cqw] text-plate">{i + 1} / {plates.length}</span>
                </figcaption>
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselNavigation alwaysShow className="left-0 top-[41%] w-full px-[3%]"
          classNameButton="bg-white p-[3%] focus-visible:outline-plate dark:bg-white [&_svg]:size-[7cqw] [&_svg]:stroke-ink" />
      </Carousel>
    </div>
  );
}
