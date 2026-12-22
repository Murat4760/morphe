"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import TipSelector from "./component";

const stageWidth = 560;
const stageHeight = 308;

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
  const hovered = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [demoPercent, setDemoPercent] = useState(15);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!hovered.current) setDemoPercent(20);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div
      ref={rootRef}
      className="h-full w-full"
      onPointerEnter={() => (hovered.current = true)}
      onPointerLeave={() => (hovered.current = false)}
    >
      <Stage>
        <style>{`
          .tip-demo { padding: 8px !important; border-radius: 18px !important; }
          .tip-demo > div:nth-child(2) { margin-top: 6px !important; }
          .tip-demo .h-20 { height: 44px !important; }
          .tip-demo .mt-4 { margin-top: 5px !important; }
          .tip-demo .mt-3 { margin-top: 5px !important; }
          .tip-demo .mt-5 { margin-top: 5px !important; padding-top: 7px !important; }
          .tip-demo .h-8 { height: 44px !important; }
        `}</style>
        <div className="flex h-full items-center justify-center">
          <TipSelector
            key={demoPercent}
            className="tip-demo w-[400px] max-w-none"
            subtotal={42.6}
            recipient={{ name: "Ayla", note: "Pickup · 19:30" }}
            percents={[10, 15, 20]}
            defaultPercent={demoPercent}
            max={25}
            currency="USD"
          />
        </div>
      </Stage>
    </div>
  );
}
