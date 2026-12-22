"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import NearestFreeTimesNotice from "./component";

const logicalWidth = 280;
const logicalHeight = 154;

function ScaledPreview({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return undefined;
    const measure = () => setScale(outer.clientWidth / logicalWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outerRef} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: logicalWidth, height: logicalHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [time, setTime] = useState("18:30");

  const stopAutoDemo = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => setTime("19:00"), 330);
    return stopAutoDemo;
  }, [reduced, stopAutoDemo]);

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopAutoDemo} onPointerDown={stopAutoDemo}>
      <ScaledPreview>
        <div className="h-full w-full bg-paper p-[4px]">
          <NearestFreeTimesNotice value={reduced ? "19:00" : time} onValueChange={setTime} />
        </div>
      </ScaledPreview>
    </div>
  );
}
