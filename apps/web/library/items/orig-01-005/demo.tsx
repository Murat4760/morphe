"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import PromoTimelineScrubber from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

const frames = [
  { src: "/library/samples/01.webp" },
  { src: "/library/samples/07.webp" },
  { src: "/library/samples/03.webp" },
  { src: "/library/samples/11.webp" },
  { src: "/library/samples/12.webp" },
  { src: "/library/samples/04.webp" },
];

const chapters = [
  { time: 0, label: "Hook" },
  { time: 5, label: "Dish" },
  { time: 10, label: "Close" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full">
      <PromoTimelineScrubber
        title="Supper cut"
        frames={frames}
        chapters={chapters}
        duration={12}
        frameRate={24}
        autoDemo={reducedFrame === false}
      />
    </div>
  );
}
