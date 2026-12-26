"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { FlutedGlass } from "./component";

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
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [shift, setShift] = useState(0);

  useEffect(() => {
    const photo = new Image();
    photo.onload = () => setImage(photo);
    photo.src = "/library/samples/06.webp";
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    let raf = 0;
    let last = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (now - last > 33) {
        last = now;
        setShift(0.08 * Math.sin((now - start) / 1000 * 0.9));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-ink text-paper">
      {reduced !== null && (
        <FlutedGlass
          image={image ?? "/library/samples/06.webp"}
          width="100%"
          height="100%"
          size={0.58}
          shadows={0.32}
          highlights={0.16}
          distortion={0.64}
          blur={0.08}
          edges={0.34}
          shift={shift}
          speed={0}
          className="absolute inset-0"
          aria-label="Dining room seen through reeded glass"
        />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 p-[6cqw]">
        <div className="max-w-[72cqw] rounded-[2cqw] bg-black/48 p-[3.5cqw] text-white backdrop-blur-[1px]">
          <p className="text-[5.8cqw] font-semibold leading-tight text-balance">Dinner behind glass</p>
          <p className="mt-[1.4cqw] text-[4cqw] leading-snug text-white/82">
            First seating 17:30, last seating 21:00.
          </p>
        </div>
      </div>
    </div>
  );
}
