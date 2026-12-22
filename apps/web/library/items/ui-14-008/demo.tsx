"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import SwapTextCard from "./component";

const stageWidth = 504;
const stageHeight = 378;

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
  const [answer, setAnswer] = useState(false);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const show = window.setTimeout(() => setAnswer(true), 2100);
    const hide = window.setTimeout(() => setAnswer(false), 4700);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [reducedFrame]);

  return (
    <Stage>
      <style>{`
        .swap-stage h5 { font-size: 17px !important; }
        .swap-stage > div > div:last-child > div > p:first-child { font-size: 25px !important; line-height: 1.08 !important; }
        .swap-stage > div > div:last-child > div > p:last-child { font-size: 21px !important; line-height: 1.18 !important; }
        .swap-auto.swap-answer > div > div:last-child > div { translate: 0 -8rem; }
        @media (prefers-reduced-motion: reduce) {
          [data-preview-item] .swap-auto > div > div:last-child > div { transition-property: translate !important; }
        }
      `}</style>
      <div ref={rootRef} className="flex h-full w-full justify-center">
        <div className={`swap-auto swap-stage pt-3 ${answer ? "swap-answer" : ""}`}>
          <SwapTextCard
            eyebrow="Good to know"
            initialText="Can we eat outside?"
            finalText="Yes. The side terrace has 18 seats, blankets after sunset and step-free access."
          />
        </div>
      </div>
    </Stage>
  );
}
