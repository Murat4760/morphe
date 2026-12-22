"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import MirrorText from "./component";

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
  const [shifted, setShifted] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => setShifted(true), 650),
      window.setTimeout(() => setShifted(false), 2850),
      window.setTimeout(() => setShifted(true), 4300),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4cqw] pb-[20cqw] pt-[3cqw] text-ink">
      <style>{`
        .mirror-echo-demo.mirror-active > div { transform: translateY(-1rem); }
      `}</style>
      <div className="flex flex-col items-center text-center">
        <div>
          <MirrorText
            text="Tasting"
            direction="up"
            className="display text-[12cqw] font-extrabold tracking-[-0.03em]"
            containerClassName={`mirror-echo-demo p-[2cqw] text-ink${shifted ? " mirror-active" : ""}`}
          />
        </div>
        <p className="mt-[1cqw] max-w-[58cqw] text-[4.5cqw] leading-snug text-steel">Five courses with warm bread, baked fish and citrus.</p>
      </div>
    </div>
  );
}
