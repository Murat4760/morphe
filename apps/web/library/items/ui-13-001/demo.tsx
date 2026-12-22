"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Calendar } from "./component";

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
  const touched = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [selected, setSelected] = useState<Date | undefined>(new Date(2027, 1, 10));

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!touched.current) setSelected(new Date(2027, 1, 17));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .booking-calendar [data-slot="button"] { font-size: 30px; }
          .booking-calendar .rdp-weekday { font-size: 20px; }
          .booking-calendar .rdp-caption_label { font-size: 26px; font-weight: 650; }
        `}</style>
        <div className="flex h-full items-start justify-center gap-[16px] px-[12px] pt-[14px]">
          <div className="w-[150px] shrink-0 pt-[18px]">
            <h2 className="display text-[30px] leading-none">Book a date</h2>
            <p className="mt-[12px] text-[19px] leading-snug text-steel">Dinner from 18:00. Closed Mondays.</p>
          </div>
          <Calendar
            className="booking-calendar w-fit shrink-0 rounded-card border border-rail bg-white p-[10px] text-ink shadow-none [--cell-size:48px]"
            classNames={{
              month: "flex w-full flex-col gap-2",
              week: "mt-1 flex w-full",
              weekday: "flex-1 select-none rounded-md font-medium text-steel",
            }}
            defaultMonth={new Date(2027, 1, 1)}
            mode="single"
            selected={selected}
            onSelect={(date) => {
              touched.current = true;
              setSelected(date);
            }}
            disabled={[{ dayOfWeek: [1] }, { before: new Date(2027, 1, 1) }, { after: new Date(2027, 1, 28) }]}
            weekStartsOn={1}
          />
        </div>
      </Stage>
    </div>
  );
}
