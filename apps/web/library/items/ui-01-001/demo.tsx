"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { TextEffect } from "./component";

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

const text = "Slow ribs, poured wine, warm bread";
const textClass = "display max-w-[13ch] text-center text-[8cqw]";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-center justify-center bg-paper px-[8cqw] text-ink">
      {reducedFrame !== null && (reducedFrame ? (
        <h1 className={textClass}>{text}</h1>
      ) : (
        <TextEffect
          as="h1"
          preset="fade-in-blur"
          per="word"
          delay={0.2}
          speedReveal={0.4}
          speedSegment={0.3}
          className={textClass}
        >
          {text}
        </TextEffect>
      ))}
    </div>
  );
}
