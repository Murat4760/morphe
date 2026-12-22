"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { MotionConfig } from "framer-motion";
import { ImageCollage, type CollageImage } from "./component";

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

const photos = [
  { src: "/library/samples/01.webp", fx: 0.1, fy: -0.03, rotate: -10, alt: "A table of mezze, bread and stew" },
  { src: "/library/samples/03.webp", fx: 0.03, fy: 0.05, rotate: 6, alt: "Adana kebab with rice" },
  { src: "/library/samples/07.webp", fx: -0.04, fy: -0.05, rotate: 9, alt: "Pizza in a wood-fired oven" },
  { src: "/library/samples/09.webp", fx: -0.1, fy: 0.04, rotate: -7, alt: "Round sourdough loaf" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const autoDrive = useRef(true);
  const [width, setWidth] = useState(0);

  const cancelAutoDrive = () => {
    autoDrive.current = false;
  };

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const root = rootRef.current;
    if (!root) return undefined;
    const timers = [2200, 4300].map((at) =>
      window.setTimeout(() => {
        if (autoDrive.current) {
          root.querySelector<HTMLElement>(".cursor-pointer")?.click();
        }
      }, at),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame]);

  const images: CollageImage[] = photos.map((photo) => ({
    src: photo.src,
    x: photo.fx * width,
    y: photo.fy * width,
    rotate: photo.rotate,
    alt: photo.alt,
  }));

  return (
    <div
      ref={rootRef}
      className="collage-demo h-full w-full overflow-hidden bg-paper text-ink"
      onPointerDownCapture={cancelAutoDrive}
      onKeyDownCapture={cancelAutoDrive}
    >
      <style>{`
        .collage-demo { container-type: inline-size; }
        .collage-demo > div > div:first-child { font-size: 3.8cqw; line-height: 1.3; }
      `}</style>
      {reducedFrame !== null && width > 0 && (
        <MotionConfig reducedMotion={reducedFrame ? "always" : "never"}>
          <ImageCollage
            images={images}
            animateEntrance={!reducedFrame}
            className="h-full min-h-0 cursor-pointer gap-[2cqw] pb-[8cqw]"
            containerClassName="h-[30cqw]"
            imageClassName="w-[18cqw] sm:w-[18cqw]"
          />
        </MotionConfig>
      )}
    </div>
  );
}
