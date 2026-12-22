"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import SkipDestinationPanel from "./component";

const stageWidth = 320;
const stageHeight = 240;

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timeout = window.setTimeout(() => setOpen(false), 2400);
    return () => window.clearTimeout(timeout);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .skip-demo[data-open="true"] > nav {
            --tw-translate-y: 1rem;
          }
        `}</style>
        <div className="skip-demo relative h-full overflow-hidden bg-paper" data-open={open ? "true" : "false"}>
          <SkipDestinationPanel />
          <div className="h-full overflow-y-auto">
            <header id="mainNavigation" className="flex h-[54px] items-center justify-between border-b border-ink/10 px-[16px]">
              <span className="display text-[20px] leading-none">Lunch counter</span>
              <span className="flex gap-[12px] text-[12px] font-semibold uppercase tracking-[0.04em] text-steel">
                <span>Menu</span>
                <span>Book</span>
              </span>
            </header>
            <main id="mainContent" className="min-h-[220px] px-[16px] py-[12px]">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-steel">Today</p>
              <h1 className="display mt-[7px] max-w-[11ch] text-[28px] leading-[0.98]">Soup, bread and salad</h1>
              <p className="mt-[10px] max-w-[29ch] text-[14px] leading-[1.3]">
                Served 12:00-15:00. $14 with tea.
              </p>
            </main>
            <footer id="mainFooter" className="border-t border-ink/10 px-[16px] py-[16px] text-[13px] leading-[1.45]">
              <p className="font-semibold">Open Tue-Sun, 12:00-22:30</p>
              <p className="mt-[3px] text-steel">020 555 0134</p>
            </footer>
          </div>
        </div>
      </Stage>
    </div>
  );
}
