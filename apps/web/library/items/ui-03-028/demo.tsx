"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import ExtrudedText from "./component";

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
  const textRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const demoPointer = useRef<{ x: number; y: number } | null>(null);
  const autoDrive = useRef(true);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    let frame = 0;
    const start = performance.now();
    const orbit = (now: number) => {
      if (!autoDrive.current || now - start >= 4500) {
        demoPointer.current = null;
        return;
      }
      const text = textRef.current;
      if (text) {
        const rect = text.getBoundingClientRect();
        if (rect.width !== 0) {
          const t = ((now - start) / 4500) * Math.PI * 2;
          demoPointer.current = {
            x: rect.left + rect.width / 2 + Math.cos(t) * rect.width * 0.9,
            y: rect.top + rect.height / 2 + Math.sin(t) * rect.width * 0.45,
          };
        }
      }
      frame = requestAnimationFrame(orbit);
    };
    frame = requestAnimationFrame(orbit);
    return () => {
      cancelAnimationFrame(frame);
      demoPointer.current = null;
    };
  }, [reducedFrame]);

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full flex-col items-center justify-center overflow-hidden bg-paper px-[6%] pb-[6%] text-ink"
      onPointerEnter={() => {
        autoDrive.current = false;
        demoPointer.current = null;
      }}
    >
      <p className="mb-[3cqw] text-[4cqw] font-medium uppercase tracking-[0.18em] text-steel">
        The kitchen is
      </p>
      {reducedFrame !== null && (
        <div ref={textRef}>
          <ExtrudedText
            text="Wood fired"
            as="div"
            depth={12}
            length={0.2}
            demoPointer={reducedFrame ? undefined : demoPointer}
            className="text-[12cqw] leading-none [--ex-face:var(--color-ink)] [--ex-far:var(--color-steel)] [--ex-near:var(--color-rail)]"
          />
        </div>
      )}
    </div>
  );
}
