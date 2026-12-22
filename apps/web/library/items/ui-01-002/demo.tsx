"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { TextLoop } from "./component";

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
  initial: { y: 0, opacity: 1 },
  animate: { y: 0, opacity: 1 },
  exit: { y: 0, opacity: 1 },
};

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container flex h-full w-full flex-col items-center justify-center gap-[4cqw] bg-paper px-[6cqw] text-ink">
      <p className="font-mono text-[5cqw] font-semibold uppercase tracking-[0.04em]">
        Tonight
      </p>
      <h1 className="display text-center text-[8cqw]">
        We are serving{" "}
        {reducedFrame !== null && (
          <TextLoop
            interval={2.2}
            transition={reducedFrame ? { duration: 0 } : { duration: 0.3 }}
            variants={reducedFrame ? stillVariants : undefined}
            trigger={!reducedFrame}
          >
            <span>pappardelle</span>
            <span>slow ribs</span>
            <span>lemon tart</span>
          </TextLoop>
        )}
      </h1>
    </div>
  );
}
