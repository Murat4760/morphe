"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import TimecodedReviewNotes from "./component";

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

const notes = [
  { id: "note-1", time: 1.6, text: "Hold on the bread crust a little longer." },
  { id: "note-2", time: 3.4, text: "The grill smoke reads well here." },
  { id: "note-3", time: 6.1, text: "Trim the pause before the fish lands." },
  { id: "note-4", time: 8.3, text: "End on the shared table, not the empty plates." },
];

const frames = [
  { src: "/library/samples/01.webp" },
  { src: "/library/samples/02.webp" },
  { src: "/library/samples/03.webp" },
  { src: "/library/samples/05.webp" },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full">
      {reducedFrame !== null && (
        <TimecodedReviewNotes
          initialNotes={notes}
          frames={frames}
          duration={10}
          frameRate={24}
          title="Supper reel pass two"
          newNoteText="Check this frame before export"
          autoDemo={!reducedFrame}
        />
      )}
    </div>
  );
}
