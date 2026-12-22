"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

import { Spokes } from "./component";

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
  const spinnerStyle = {
    "--duration": "1.1s",
    ...(reducedFrame ? { animationName: "none" } : {}),
  } as CSSProperties;

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4cqw] pb-14 text-ink">
      {reducedFrame !== null && (
        <div className="shelf flex w-[86cqw] items-center gap-[4cqw] p-[4cqw]">
          <Spokes aria-hidden="true" className="size-[13cqw] shrink-0 text-ink" style={spinnerStyle} />
          <div className="min-w-0">
            <p className="font-mono text-[4.4cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
              Kitchen status
            </p>
            <p className="mt-[1.5cqw] text-[5cqw] font-semibold leading-tight">
              Checking tonight’s tables…
            </p>
            <p className="mt-[1cqw] text-[4.4cqw] leading-tight text-steel">
              Usually takes a few seconds
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
