"use client";

import { useEffect, useRef, useState } from "react";
import { BlurFade } from "./component";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [standaloneReduced, setStandaloneReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStandaloneReduced(Boolean(reduced && root && !root.closest("[data-preview-item]")));
  }, []);

  const entrance = standaloneReduced ? { initial: false as const } : {};

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      {standaloneReduced === null ? null : (
        <div className="mt-[9cqw] flex w-[84cqw] flex-col items-center text-center">
          <BlurFade {...entrance} duration={0.9} delay={0} blur="5px">
            <p className="font-mono text-[4cqw] font-semibold uppercase tracking-wide text-steel">Our kitchen</p>
          </BlurFade>
          <BlurFade {...entrance} duration={0.9} delay={0.16} blur="5px">
            <p className="display mt-[2cqw] max-w-[13ch] text-[7cqw] leading-none">A quiet room for supper</p>
          </BlurFade>
          <BlurFade {...entrance} duration={0.9} delay={0.32} blur="5px">
            <div className="mt-[5cqw] flex items-center justify-center gap-[2cqw] rounded-full border border-rail bg-white px-[4cqw] py-[2.4cqw] text-[4.2cqw] font-semibold">
              <span>Menu</span>
              <span className="text-steel">Hours</span>
              <span className="text-steel">Book</span>
            </div>
          </BlurFade>
        </div>
      )}
    </div>
  );
}
