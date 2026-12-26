"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import ThumbnailRailViewer, { type ThumbnailRailImage } from "./component";

const photos: ThumbnailRailImage[] = [
  {
    src: "/library/samples/02.webp",
    alt: "Baked fish with lemon and tomato",
    label: "Baked fish",
    caption: "Lemon, tomato and herbs · £18",
  },
  {
    src: "/library/samples/12.webp",
    alt: "Sliced steak with asparagus",
    label: "Sliced steak",
    caption: "Asparagus and pan juices · £24",
  },
  {
    src: "/library/samples/08.webp",
    alt: "Salad bowl with avocado and chickpeas",
    label: "Salad bowl",
    caption: "Avocado, chickpeas and citrus · £13",
  },
  {
    src: "/library/samples/04.webp",
    alt: "Two pieces of pistachio baklava",
    label: "Baklava",
    caption: "Pistachio, honey and tea · £8",
  },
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
  const [activeIndex, setActiveIndex] = useState(0);
  const userChose = useRef(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!userChose.current) setActiveIndex(1);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const choose = (nextIndex: number) => {
    userChose.current = true;
    setActiveIndex(nextIndex);
  };

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="box-border h-full w-full px-[2%] pt-[2%] pb-[20%]">
        <ThumbnailRailViewer
          images={photos}
          index={activeIndex}
          onIndexChange={choose}
          label="Dinner menu photo gallery"
        />
      </div>
    </div>
  );
}
