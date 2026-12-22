"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import ErrorSummaryForm from "./component";

const demoWidth = 280;
const demoHeight = 154;

function DemoStage({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return undefined;
    const update = () => setZoom(outer.clientWidth / demoWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outerRef} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: demoWidth, height: demoHeight, zoom }}>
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
  const formRef = useRef<HTMLFormElement>(null);
  const timerRef = useRef<number | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  const stopAutoDemo = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => formRef.current?.requestSubmit(), 520);
    return stopAutoDemo;
  }, [reduced, stopAutoDemo]);

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDown={stopAutoDemo} onPointerDown={stopAutoDemo}>
      <DemoStage>
        <div className="h-full w-full bg-paper p-[6px]">
          <ErrorSummaryForm className="[--esf-font-size:14px]" ref={formRef} />
        </div>
      </DemoStage>
    </div>
  );
}
