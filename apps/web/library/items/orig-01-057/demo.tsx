"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import DishQuotePeek from "./component";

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
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [openId, setOpenId] = useState<string | null>(null);

  const stopAutoDemo = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timersRef.current = [
      window.setTimeout(() => setOpenId("baked-fish"), 260),
      window.setTimeout(() => setOpenId("charred-chicken"), 920),
    ];
    return stopAutoDemo;
  }, [reduced, stopAutoDemo]);

  const shownOpenId = reduced ? "charred-chicken" : openId;

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopAutoDemo} onPointerDown={stopAutoDemo}>
      <ScaledPreview>
        <div className="h-full w-full bg-paper p-[5px]">
          <DishQuotePeek openId={shownOpenId} onOpenChange={setOpenId} />
        </div>
      </ScaledPreview>
    </div>
  );
}
