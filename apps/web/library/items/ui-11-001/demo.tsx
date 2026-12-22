"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { TextAnimate } from "./component";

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-center justify-center bg-paper px-[8cqw] text-ink">
      {reducedFrame !== null && (
        <TextAnimate
          as="h1"
          by="word"
          animation="blurInUp"
          delay={0.2}
          duration={1.6}
          startOnView={false}
          initial={reducedFrame ? "show" : "hidden"}
          className="display max-w-[13ch] text-center text-[8cqw]"
        >
          Fresh pasta rolled every morning
        </TextAnimate>
      )}
    </div>
  );
}
