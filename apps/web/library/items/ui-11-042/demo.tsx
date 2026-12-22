"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

import { KineticText } from "./component";

const text = "Seasonal";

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
  const [demoIndex, setDemoIndex] = useState<number | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced !== false) return undefined;

    let step = -1;
    let interval = 0;
    let start = 0;
    let finish = 0;
    let stopped = false;

    const clearTimers = () => {
      window.clearTimeout(start);
      window.clearTimeout(finish);
      window.clearInterval(interval);
    };
    const stop = () => {
      if (stopped) return;
      stopped = true;
      clearTimers();
      setDemoIndex(null);
    };
    const advance = () => {
      step += 1;
      const length = text.length;
      const position = step % length;
      const backwards = Math.floor(step / length) % 2 === 1;
      setDemoIndex(backwards ? length - 1 - position : position);
      if (step >= length * 2 - 1) {
        window.clearInterval(interval);
        finish = window.setTimeout(() => setDemoIndex(null), 500);
      }
    };

    start = window.setTimeout(() => {
      advance();
      interval = window.setInterval(advance, 100);
    }, 250);

    root.addEventListener("pointermove", stop);
    root.addEventListener("pointerdown", stop);
    root.addEventListener("focusin", stop);
    return () => {
      root.removeEventListener("pointermove", stop);
      root.removeEventListener("pointerdown", stop);
      root.removeEventListener("focusin", stop);
      stop();
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-[55cqw] w-full items-center justify-center px-[5cqw]">
        <div className="w-full text-center">
          <p className="font-mono text-[3.6cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Today
          </p>
          <KineticText
            text={text}
            as="h2"
            demoIndex={demoIndex}
            className="mt-[2.5cqw] justify-center font-display text-[13cqw] leading-none tracking-[-0.03em] [font-stretch:118%]"
          />
          <p className="mt-[2.8cqw] text-[3.8cqw] leading-snug text-steel">
            Mains change at 17:00. Ask about today’s fish.
          </p>
        </div>
      </div>
    </div>
  );
}
