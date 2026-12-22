"use client";

import { useEffect, useRef, useState } from "react";
import TestimonialsCard from "./component";

function useStandaloneReducedMotion(rootRef: React.RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);
  return reduced;
}

const items = [
  {
    id: "mara",
    title: "Mara",
    description: "Warm soup, fresh bread and a calm lunch.",
    image: "/library/samples/01.webp",
    alt: "A table of mezze, bread and stew",
  },
  {
    id: "owen",
    title: "Owen",
    description: "Baked hake, good wine and a quiet room.",
    image: "/library/samples/02.webp",
    alt: "Baked fish with lemon and tomato",
  },
  {
    id: "lena",
    title: "Lena",
    description: "Careful allergy handling and excellent baklava.",
    image: "/library/samples/04.webp",
    alt: "Two pieces of pistachio baklava",
  },
];

function useWidth(ref: React.RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const width = useWidth(rootRef);

  if (reduced === null) return <div className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-center justify-center px-[3cqw] pb-[19cqw]">
      <TestimonialsCard
        items={items}
        width={width ? Math.round(width * 0.9) : 250}
        autoPlay={!reduced}
        autoPlayInterval={1500}
        showNavigation={false}
        showCounter={false}
        className="p-0 text-ink"
      />
      </div>
    </div>
  );
}
