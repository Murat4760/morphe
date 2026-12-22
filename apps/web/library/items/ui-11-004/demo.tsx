"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { WordRotate } from "./component";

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

const words = ["Fresh pasta", "Warm bread", "Late dinners"];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container flex h-full w-full flex-col items-center justify-center gap-[1cqw] bg-paper p-6 text-center text-ink">
      <p className="text-[6cqw] text-steel">Book a table for</p>
      {reducedFrame !== null && (reducedFrame ? (
        <div className="overflow-hidden py-2">
          <h1 className="display text-[10cqw]">{words[0]}</h1>
        </div>
      ) : (
        <WordRotate words={words} className="display text-[10cqw]" />
      ))}
      <p className="text-[5cqw] text-steel">Open daily from noon</p>
    </div>
  );
}
