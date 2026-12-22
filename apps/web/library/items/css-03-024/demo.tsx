"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import PaperCrumple from "./component";

const stageWidth = 560;
const stageHeight = 308;

const notes = [
  { id: "rice", tag: "Supplier", text: "Order rice before Thursday 10 am.", tone: "yellow" as const },
  { id: "table", tag: "Booking", text: "Confirm eight seats for Friday 7 pm.", tone: "mint" as const },
];

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.min(1, Math.max(0.1, el.clientWidth / stageWidth)));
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

  useEffect(() => {
    const timer = window.setTimeout(() => {
      rootRef.current?.querySelector<HTMLButtonElement>(".pc-note.pc-yellow .pc-x")?.click();
    }, 700);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div ref={rootRef} className="h-full w-full">
      <style>{`
        .paper-crumple { gap: 8px; width: 100%; }
        .paper-crumple .pc-kicker { font-size: 17px; }
        .paper-crumple .pc-head h1 { font-size: 28px; line-height: 1.05; }
        .paper-crumple .pc-board { border-width: 6px; padding: 12px 12px 8px; gap: 10px; }
        .paper-crumple .pc-notes { gap: 12px; }
        .paper-crumple .pc-note { min-height: 128px; padding: 10px 11px 9px; gap: 4px; }
        .paper-crumple .pc-tag { font-size: 14px; }
        .paper-crumple .pc-text { font-size: 25px; line-height: 1.12; }
        .paper-crumple .pc-x { min-height: 30px; font-size: 17px; padding: 2px 12px; }
        .paper-crumple .pc-foot { min-height: 50px; gap: 9px; }
        .paper-crumple .pc-say { font-size: 17px; padding: 4px 8px; }
        .paper-crumple .pc-restore { min-height: 34px; font-size: 17px; padding: 4px 14px; }
        .paper-crumple .pc-bin { width: 64px; height: 52px; }
        .paper-crumple .pc-count { font-size: 14px; }
      `}</style>
      <Stage>
        <PaperCrumple notes={notes} />
      </Stage>
    </div>
  );
}
