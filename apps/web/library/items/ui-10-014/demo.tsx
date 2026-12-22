"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { HaloProgress } from "./component";

const stageWidth = 420;
const stageHeight = 231;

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

const rows = [
  { label: "Date and time", value: "Fri 8 Jan, 19:00", done: true },
  { label: "Guests", value: "2 guests", done: true },
  { label: "Note", value: "Allergy note missing", done: false },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (reducedFrame === null) return undefined;
    let frame = 0;
    const timer = window.setTimeout(() => {
      frame = requestAnimationFrame(() => setValue(67));
    }, reducedFrame ? 0 : 220);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .draft-progress > div:first-child { margin-bottom: 7px; }
          .draft-progress > div:first-child > :first-child { font-size: 16px; line-height: 1.1; }
          .draft-progress > div:first-child > :last-child { font-size: 15px; line-height: 1.1; }
        `}</style>
        <div className="flex h-full items-center justify-center px-5">
          <section className="draft-demo w-full max-w-[354px] rounded-lg border border-rail bg-white p-4 text-ink shadow-none" aria-labelledby="draft-title">
            <div className="flex items-center justify-end gap-3">
              <p className="text-[14px] text-steel">2 of 3 ready</p>
            </div>
            <h2 id="draft-title" className="mt-3 text-[22px] font-semibold leading-none tracking-[-0.02em]">Dinner booking</h2>
            <ul className="mt-3 space-y-2">
              {rows.map((row) => (
                <li key={row.label} className="flex items-center gap-2 text-[15px] leading-none">
                  <span
                    aria-hidden="true"
                    className={`inline-flex size-[18px] items-center justify-center rounded-full border text-[12px] font-semibold ${row.done ? "border-ink bg-ink text-white" : "border-rail bg-paper text-steel"}`}
                  >
                    {row.done ? "✓" : ""}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-steel">{row.label}</span>
                  <span className="shrink-0 font-medium text-ink">{row.value}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              {reducedFrame !== null && (
                <HaloProgress
                  className="draft-progress"
                  label="Booking details"
                  reducedMotion={reducedFrame}
                  showValue
                  value={value}
                />
              )}
            </div>
          </section>
        </div>
      </Stage>
    </div>
  );
}
