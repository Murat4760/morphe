"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Pointer } from "./component";

type Point = { x: number; y: number } | null;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [point, setPoint] = useState<Point>(null);
  const [pointerArrived, setPointerArrived] = useState(false);

  useEffect(() => {
    const element = photoRef.current;
    if (!element) return undefined;
    const update = () => setSize({ width: element.clientWidth, height: element.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reduced === null || pointerArrived || !size.width || !size.height) return undefined;
    if (reduced) {
      const still = window.setTimeout(() => {
        setPoint({ x: size.width * 0.66, y: size.height * 0.42 });
      }, 0);
      return () => window.clearTimeout(still);
    }

    let raf = 0;
    const started = performance.now();
    const move = (now: number) => {
      const time = (now - started) / 1000;
      setPoint({
        x: size.width * (0.5 + 0.31 * Math.cos(time * 0.82)),
        y: size.height * (0.4 + 0.17 * Math.sin(time * 1.17)),
      });
      raf = requestAnimationFrame(move);
    };
    raf = requestAnimationFrame(move);
    return () => cancelAnimationFrame(raf);
  }, [reduced, pointerArrived, size.width, size.height]);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div
        ref={photoRef}
        className="relative h-full w-full overflow-hidden"
        onPointerMove={() => {
          if (!pointerArrived) {
            setPointerArrived(true);
            setPoint(null);
          }
        }}
      >
        <img
          src="/library/samples/03.webp"
          width={1200}
          height={900}
          alt="Grilled meat skewer with flatbread, pepper, lemon and bulgur"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/72 via-black/34 to-transparent px-[5cqw] pb-[10cqw] pt-[4cqw] text-white">
          <p className="font-mono text-[3.7cqw] font-semibold uppercase leading-none tracking-[0.06em]">
            From the grill
          </p>
          <h2 className="display mt-[1.4cqw] text-[6.5cqw] leading-none">Adana plate</h2>
          <p className="mt-[1.6cqw] max-w-[52cqw] text-[4cqw] leading-snug">
            Flatbread, pepper and bulgur · £18 · contains gluten
          </p>
        </div>
        <Pointer demoPoint={point} animateEntrance={reduced !== true}>
          <div className="whitespace-nowrap rounded-full border border-white/70 bg-black/78 px-[3.4cqw] py-[2cqw] font-semibold text-[4cqw] leading-none text-white shadow-[0_8px_24px_rgba(0,0,0,0.34)] backdrop-blur-sm">
            Dish notes
          </div>
        </Pointer>
      </div>
    </div>
  );
}
