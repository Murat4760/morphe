"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import ServiceSentimentScale from "./component";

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
  const timersRef = useRef<number[]>([]);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [value, setValue] = useState([3]);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    timersRef.current = [
      window.setTimeout(() => setValue([4]), 500),
      window.setTimeout(() => setValue([2]), 2800),
      window.setTimeout(() => setValue([3]), 4300),
    ];
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reducedFrame]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <style>{`
        .sentiment-demo [data-slot="label"] { font-size: 5cqw; line-height: 1.15; }
        .sentiment-demo [data-slot="label"] + span { font-size: 4.6cqw; line-height: 1.15; white-space: nowrap; }
        .sentiment-demo .space-y-3 > * + * { margin-top: 3cqw; }
        .sentiment-demo [data-slot="slider"] { min-height: 15.8cqw; flex: 1 1 auto; min-width: 0; }
        .sentiment-demo [data-slot="slider-thumb"] { width: 5.8cqw; height: 5.8cqw; }
        .sentiment-demo [data-slot="slider-track"] { height: 1.8cqw; }
        .sentiment-demo .flex.items-center.gap-2 > span { width: 15cqw; font-size: 3.7cqw; line-height: 1.05; color: var(--color-steel); }
        .sentiment-demo .flex.items-center.gap-2 > span:last-child { text-align: right; }
      `}</style>
      <div className="sentiment-demo shelf mt-[7cqw] w-[88cqw] p-[5cqw]">
        <ServiceSentimentScale
          onValueChange={setValue}
          question="How was service tonight?"
          value={value}
        />
        <p className="mt-[3cqw] text-[4cqw] leading-[1.15] text-steel">
          One tap, no account.
        </p>
      </div>
    </div>
  );
}
