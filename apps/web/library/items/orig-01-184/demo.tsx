"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import HostSignedNote from "./component";

const lines = [
  "Thank you for being at our table.",
  "We cook each plate to order.",
  "Tell us before you go if we missed the mark.",
];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full">
      {reduced !== null && (
        <HostSignedNote
          lines={lines}
          signoff="Your host"
          postscript="A printed menu card is ready if you would like one."
          reducedMotion={reduced}
        />
      )}
    </div>
  );
}
