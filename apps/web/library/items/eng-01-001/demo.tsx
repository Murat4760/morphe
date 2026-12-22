"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import WavyMenuLink from "./component";

const stageWidth = 280;
const stageHeight = 210;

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

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const link = rootRef.current?.querySelector("a");
    if (!link) return undefined;
    const enter = window.setTimeout(() => {
      link.dispatchEvent(new PointerEvent("pointerenter", { bubbles: false }));
    }, 260);
    const leave = window.setTimeout(() => {
      link.dispatchEvent(new PointerEvent("pointerleave", { bubbles: false }));
    }, 3450);
    return () => {
      window.clearTimeout(enter);
      window.clearTimeout(leave);
    };
  }, [reducedFrame]);

  return (
    <Stage>
      <div ref={rootRef} className="relative h-full w-full px-5 pt-5">
        <div className="text-center">
          <WavyMenuLink
            href="#seasonal-menu"
            label="Seasonal menu"
            className="display text-[30px] leading-none tracking-tight text-ink no-underline"
          />
          <p id="seasonal-menu" className="mt-3 text-[14px] font-semibold leading-snug text-steel">
            Wood fired fish · served until 22:00
          </p>
        </div>
      </div>
    </Stage>
  );
}
