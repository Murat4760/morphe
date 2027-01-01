"use client";

import { CalendarDate, getLocalTimeZone, today } from "@internationalized/date";
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import TypedDatePicker from "./component";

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const interruptedRef = useRef(false);
  const minimum = useMemo(() => today(getLocalTimeZone()), []);
  const choices = useMemo(
    () => [minimum.add({ days: 4 }), minimum.add({ days: 11 }), minimum.add({ days: 18 })],
    [minimum],
  );
  const [date, setDate] = useState<CalendarDate | null>(null);

  useEffect(() => {
    if (reduced === null) return undefined;
    if (reduced) {
      const timer = window.setTimeout(() => setDate(choices[2]), 0);
      return () => window.clearTimeout(timer);
    }
    const timers = choices.map((choice, index) => window.setTimeout(() => {
      if (!interruptedRef.current) setDate(choice);
    }, 250 + index * 700));
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [choices, reduced]);

  const interrupt = () => {
    interruptedRef.current = true;
  };

  return (
    <div ref={rootRef} className="tdp-demo h-full w-full" onKeyDownCapture={interrupt} onPointerDownCapture={interrupt}>
      <Stage>
        <style>{`
          .tdp-demo-card { width: 258px; height: 145px; margin: 6px auto 0; padding: 8px 10px; overflow: visible; }
          .tdp-demo-title { margin: 0; font-size: 15px; line-height: 1.05; letter-spacing: -.02em; font-weight: 800; }
          .tdp-demo-sub { margin: 2px 0 7px; color: #5c666b; font-size: 8.8px; line-height: 1.1; }
          .tdp-demo .tdp-label { font-size: 10.5px; }
          .tdp-demo .tdp [data-slot=input], .tdp-demo .tdp input { font-size: 10px; }
          .tdp-demo .tdp-message { margin-top: 3px; font-size: 8px; }
          .tdp-demo .tdp-popover { top: -66px !important; bottom: auto !important; width: 226px; max-height: 204px !important; }
          .tdp-demo .tdp-popover [role="dialog"] { padding: 4px !important; }
          .tdp-demo .tdp-popover [role="dialog"] > div { margin-inline: auto; }
          .tdp-demo .tdp-popover header { height: 24px; padding-bottom: 0; }
          .tdp-demo .tdp-popover header button { width: 24px !important; height: 24px !important; }
          .tdp-demo .tdp-popover header > *:not(button) { font-size: 10px !important; line-height: 1.1 !important; }
          .tdp-demo .tdp-popover th { width: 28px !important; height: 12px !important; font-size: 7px !important; }
          .tdp-demo .tdp-popover td { width: 28px !important; height: 24px !important; padding: 0 !important; font-size: 9px !important; }
          .tdp-demo .tdp-popover td > div { width: 28px !important; height: 24px !important; font-size: 9px !important; }
          .tdp-demo .tdp-popover table { margin-inline: auto; }
        `}</style>
        <section className="tdp-demo-card shelf" aria-labelledby="tdp-demo-title">
          <h2 className="tdp-demo-title" id="tdp-demo-title">Book dinner</h2>
          <p className="tdp-demo-sub">Tuesday to Saturday · 17:30–22:00</p>
          <TypedDatePicker
            description="Tables for two to six guests. Past days are unavailable."
            minValue={minimum}
            onChange={(next) => setDate(next instanceof CalendarDate ? next : null)}
            popoverPlacement="top"
            value={date}
          />
        </section>
      </Stage>
    </div>
  );
}
