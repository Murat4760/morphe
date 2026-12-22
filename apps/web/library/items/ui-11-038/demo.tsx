"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import { WarpBackground } from "./component";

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
    <div ref={rootRef} className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4cqw] pb-14 text-ink">
      {reducedFrame !== null && (
        <WarpBackground
          beamsPerSide={reducedFrame ? 0 : 3}
          beamDelayMax={1.2}
          beamDuration={2.8}
          beamSize={7}
          className="w-[88cqw] rounded-[2cqw] border-rail bg-white p-[5cqw]"
          gridColor="var(--color-rail)"
          perspective={110}
        >
          <div className="text-center">
            <p className="font-mono text-[4.6cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
              Set menu
            </p>
            <p className="display mt-[2cqw] text-[6.4cqw] leading-none">
              Wood fired fish
            </p>
            <div className="mt-[2.5cqw] flex items-center justify-center gap-[3cqw] text-[4.6cqw] leading-tight text-steel">
              <span>Lemon, tomato, warm bread</span>
              <span className="font-semibold text-ink">$24</span>
            </div>
          </div>
        </WarpBackground>
      )}
    </div>
  );
}
