"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ImageComparison, ImageComparisonImage, ImageComparisonSlider } from "./component";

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
  const boxRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const reducedFrame = useStandaloneReducedMotion(boxRef);
  const [demoPosition, setDemoPosition] = useState<number | null>(null);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    let frame = 0;
    const start = performance.now();
    const duration = 4500;
    const sweep = (now: number) => {
      if (!pausedRef.current) {
        const t = (now - start) / duration;
        if (t >= 1) {
          setDemoPosition(null);
          return;
        }
        setDemoPosition(50 + 34 * Math.sin(t * Math.PI * 2));
      }
      frame = requestAnimationFrame(sweep);
    };
    frame = requestAnimationFrame(sweep);
    return () => cancelAnimationFrame(frame);
  }, [reducedFrame]);

  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div
        ref={boxRef}
        className="absolute inset-x-[5%] top-[5%] bottom-[max(56px,27%)]"
        onPointerEnter={(event) => {
          if (event.nativeEvent.isTrusted) pausedRef.current = true;
        }}
        onPointerLeave={(event) => {
          if (event.nativeEvent.isTrusted) pausedRef.current = false;
        }}
      >
        <ImageComparison className="h-full w-full rounded-card border border-rail" enableHover demoPosition={demoPosition}>
          <ImageComparisonImage src="/library/samples/12.webp" alt="Sliced steak with asparagus" position="left" />
          <ImageComparisonImage src="/library/samples/08.webp" alt="Salad bowl with avocado and chickpeas" position="right" />
          <ImageComparisonSlider className="w-[3px] bg-white">
            <div className="absolute left-1/2 top-1/2 h-[clamp(28px,11cqw,64px)] w-[clamp(18px,6cqw,36px)] -translate-x-1/2 -translate-y-1/2 rounded-[4px] bg-white shadow" />
          </ImageComparisonSlider>
        </ImageComparison>
      </div>
    </div>
  );
}
