"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ComicText } from "./component";

const stageWidth = 640;
const controlStripHeight = 56;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ scale: 1, height: 424 });

  useEffect(() => {
    const element = outer.current;
    if (!element) return undefined;
    const update = () => {
      const scale = Math.max(0.1, element.clientWidth / stageWidth);
      setStage({ scale, height: Math.max(1, (element.clientHeight - controlStripHeight) / scale) });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stage.height, zoom: stage.scale }}>
        {children}
      </div>
    </div>
  );
}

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
      <Stage>
        {reduced === null ? null : (
          <MotionConfig reducedMotion={reduced ? "user" : "never"}>
            <div className="flex h-full w-full items-center justify-center bg-paper px-10 text-ink">
              <section className="shelf w-[540px] px-8 py-6 text-center" aria-labelledby="pie-day-title">
                <p className="font-mono text-[20px] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
                  Friday at the corner kitchen
                </p>
                <div className="mt-4 flex justify-center" id="pie-day-title">
                  <ComicText
                    fontSize={4.2}
                    style={{ fontFamily: "var(--font-display), Impact, sans-serif" }}
                  >
                    Pie day!
                  </ComicText>
                </div>
                <p className="mx-auto mt-5 max-w-[390px] text-[24px] font-semibold leading-snug">
                  Apple pie with cream, baked in the morning.
                </p>
                <p className="mt-2 text-[21px] leading-snug text-steel">
                  One slice £6 · while it lasts
                </p>
              </section>
            </div>
          </MotionConfig>
        )}
      </Stage>
    </div>
  );
}
