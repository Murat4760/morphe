"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ImageRippleEffect } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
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
  const [demoPointer, setDemoPointer] = useState<{ x: number; y: number; active: boolean } | null>(null);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    let raf = 0;
    let start = 0;
    const move = (now: number) => {
      if (!start) start = now;
      const elapsed = now - start;
      if (elapsed > 5000) {
        setDemoPointer(null);
        return;
      }
      const t = elapsed / 1000;
      setDemoPointer({
        x: 0.5 + Math.cos(t * 2.1) * 0.24,
        y: 0.52 + Math.sin(t * 2.7) * 0.18,
        active: true,
      });
      raf = requestAnimationFrame(move);
    };
    raf = requestAnimationFrame(move);
    return () => cancelAnimationFrame(raf);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-ink text-paper">
      <ImageRippleEffect
        className="h-full"
        images={[{ src: "/library/samples/10.webp", widthScale: 0.76, heightScale: 0.72 }]}
        distortionStrength={0.09}
        waveCount={72}
        demoPointer={reducedFrame ? null : demoPointer}
      >
        <div className="flex h-full flex-col justify-between p-[5cqw]">
          <div className="max-w-[52cqw] rounded-[1.8cqw] bg-paper/92 p-[2.4cqw] text-ink shadow-sm">
            <p className="font-mono text-[3.8cqw] font-semibold uppercase tracking-[0.05em] text-steel">Drinks menu</p>
            <p className="mt-[1cqw] text-[5cqw] font-semibold leading-tight">Citrus spritz, poured cold</p>
          </div>
          <p className="mb-[27cqw] max-w-[44cqw] self-end rounded-[1.6cqw] bg-ink/78 px-[3cqw] py-[2cqw] text-right text-[4.3cqw] leading-snug text-paper">
            140 TL · orange, tonic, ice
          </p>
        </div>
      </ImageRippleEffect>
    </div>
  );
}
