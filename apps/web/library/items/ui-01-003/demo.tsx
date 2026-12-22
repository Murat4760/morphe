"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { TextRoll } from "./component";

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

const stillVariants = {
  enter: {
    initial: { rotateX: 90 },
    animate: { rotateX: 90 },
  },
  exit: {
    initial: { rotateX: 0 },
    animate: { rotateX: 0 },
  },
};

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container flex h-full w-full flex-col items-center justify-center gap-[4cqw] bg-paper px-[6cqw] text-ink">
      <p className="font-mono text-[5cqw] font-semibold uppercase tracking-[0.04em]">
        Now seating
      </p>
      {reducedFrame !== null && (
        <TextRoll
          duration={reducedFrame ? 0 : 0.6}
          getEnterDelay={(i) => i * 0.12}
          getExitDelay={(i) => i * 0.12 + 0.3}
          variants={reducedFrame ? stillVariants : undefined}
          className="display text-[10cqw]"
        >
          Book a table
        </TextRoll>
      )}
    </div>
  );
}
