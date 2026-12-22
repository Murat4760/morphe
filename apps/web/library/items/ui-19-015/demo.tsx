"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Component from "./component";

const stageWidth = 280;
const stageHeight = 154;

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
  const [checked, setChecked] = useState<boolean | "indeterminate">(false);

  useEffect(() => {
    if (reducedFrame === null) return undefined;
    const timer = window.setTimeout(() => setChecked(true), reducedFrame ? 0 : 500);
    return () => window.clearTimeout(timer);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="h-full w-full">
      {reducedFrame !== null && (
        <Stage>
          <div className="flex h-full items-start justify-center px-[6px] pt-[1px]">
            <div className="shelf w-full px-[7px] py-[5px]">
              <Component
                autoComplete="off"
                checked={checked}
                description="One short line, no extra charge."
                focusInputOnCheck={false}
                inputLabel="Cake message"
                label="Add a cake message"
                name="cakeMessage"
                onCheckedChange={setChecked}
                placeholder="Happy birthday…"
              />
            </div>
          </div>
        </Stage>
      )}
    </div>
  );
}
