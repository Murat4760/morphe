"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LightBoard } from "./component";

const stageWidth = 640;
const stageHeight = 480;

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

function useStandaloneReducedMotion(rootRef: React.RefObject<HTMLDivElement | null>) {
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

const signColors = {
  background: "rgba(238, 240, 236, 0.07)",
  drawLine: "rgba(242, 194, 0, 0.46)",
  textDim: "rgba(242, 194, 0, 0.32)",
  textBright: "rgba(242, 194, 0, 1)",
};

export default function Demo() {
  const root = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(root);

  return (
    <Stage>
      <div ref={root} className="flex h-full w-full items-start justify-center pt-[118px]">
        <div className="text-center">
          <div className="inline-block rounded-[18px] border border-ink bg-ink px-[8px] py-[18px] shadow-[0_14px_34px_rgba(20,24,26,0.22)]">
            <div role="img" aria-label="Menu written in moving dot-matrix lights" className="w-[616px]">
              <LightBoard
                text="menu"
                rows={5}
                lightSize={10}
                gap={4}
                updateInterval={800}
                colors={signColors}
                disableDrawing
                paused={reducedFrame !== false}
              />
            </div>
          </div>
          <p className="mt-[22px] font-mono text-[32px] font-semibold uppercase tracking-[0.08em] text-steel">
            Tonight at the counter
          </p>
        </div>
      </div>
    </Stage>
  );
}
