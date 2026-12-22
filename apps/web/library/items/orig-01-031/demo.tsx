"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import ReviewPhotoStrip from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

const photos = [
  { src: "/library/samples/02.webp", alt: "Baked fish with lemon and tomato", label: "Baked fish" },
  { src: "/library/samples/03.webp", alt: "Grilled kebab with pepper and flatbread", label: "Grilled kebab" },
  { src: "/library/samples/04.webp", alt: "Two pieces of pistachio baklava", label: "Pistachio baklava" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full">
      {reducedFrame !== null && (
        <ReviewPhotoStrip
          quote="The fish arrived hot, the bread was still warm, and every plate felt carefully timed."
          attribution="Weekend table guest"
          photos={photos}
          autoOpen={!reducedFrame}
        />
      )}
    </div>
  );
}
