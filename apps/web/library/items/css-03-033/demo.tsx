"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import HingedAnswerFlaps from "./component";

const stageWidth = 280;
const stageHeight = 210;

function Stage({ children }: { children: ReactNode }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return undefined;
    const update = () => setScale(Math.max(0.1, outer.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outerRef} className="relative h-full w-full overflow-hidden bg-paper text-ink">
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
    const update = () => setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const questions = [
  {
    question: "Do you take walk-ins?",
    answer: "Yes. Bar seats are held for walk-ins every evening.",
  },
  {
    question: "Can you note allergies?",
    answer: "Yes. Add them to the booking or call 000 000 0000.",
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const interruptedRef = useRef(false);
  const [demoIndex, setDemoIndex] = useState<number | null>(0);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!interruptedRef.current) setDemoIndex(1);
      }, 500),
      window.setTimeout(() => {
        if (!interruptedRef.current) setDemoIndex(0);
      }, 4200),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [reduced]);

  const interrupt = () => {
    interruptedRef.current = true;
  };

  return (
    <div ref={rootRef} className="h-full w-full" onKeyDownCapture={interrupt} onPointerDownCapture={interrupt}>
      <Stage>
        <style>{`
          .hinge-demo-card { width: 258px; margin: 4px auto 0; padding: 8px 10px 5px; font-size: 11px; line-height: 1.25; }
          .hinge-demo-card h2 { margin: 0 0 2px; font-size: 15px; line-height: 1.05; letter-spacing: -.02em; font-weight: 800; }
          .hinge-demo-card .hinge-q { padding-block: 7px; font-size: 11px; line-height: 1.15; min-height: 32px; }
          .hinge-demo-card .hinge-flap { padding: 6px 8px 8px; font-size: 9.8px; line-height: 1.25; }
          .hinge-demo-note { margin: 3px 0 0; color: #5c666b; font-size: 8.5px; line-height: 1.1; }
        `}</style>
        <section className="hinge-demo-card shelf" aria-labelledby="hinge-demo-title">
          <h2 id="hinge-demo-title">Before you book</h2>
          <HingedAnswerFlaps items={questions} demoIndex={demoIndex} />
          <p className="hinge-demo-note">Dinner 17:30–22:00 · lunch from £18</p>
        </section>
      </Stage>
    </div>
  );
}
