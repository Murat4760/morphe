"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { TextShimmer } from "./component";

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

const text = "The kitchen is firing your bread";
const textClass = "display max-w-[12ch] text-center text-[6.5cqw] [--base-color:var(--color-steel)] [--base-gradient-color:var(--color-ink)]";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container flex h-full w-full flex-col items-center justify-center gap-[4cqw] bg-paper px-[6cqw] text-ink">
      <p className="font-mono text-[5cqw] font-semibold uppercase tracking-[0.04em]">
        Table for two
      </p>
      {reducedFrame !== null && (reducedFrame ? (
        <p className={textClass}>{text}</p>
      ) : (
        <TextShimmer duration={2.4} className={textClass}>
          {text}
        </TextShimmer>
      ))}
    </div>
  );
}
