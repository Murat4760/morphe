"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import ShowQr from "./component";

const stageWidth = 280;
const stageHeight = 210;
const menuUrl = "https://example.com/menu";

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = outer.current;
    if (!element) return undefined;
    const update = () => setScale(Math.max(0.1, element.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-white text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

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
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const steps: Array<[number, boolean]> = [
      [500, true],
      [3900, false],
      [5100, true],
    ];
    timersRef.current = steps.map(([delay, value]) =>
      window.setTimeout(() => setExpanded(value), delay),
    );
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      <Stage>
        {reduced !== null && (
          <div className="h-[154px] w-full">
            <ShowQr
              value={menuUrl}
              buttonLabel="Menu QR"
              reducedMotion={!reduced ? false : true}
              expanded={reduced ? true : expanded}
              onExpandedChange={setExpanded}
            />
          </div>
        )}
      </Stage>
    </div>
  );
}
