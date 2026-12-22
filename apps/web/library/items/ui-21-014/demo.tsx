"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { FlapBoard, type FlapRow } from "./component";

const stageWidth = 560;
const stageHeight = 292;

const columns = [
  { key: "service", label: "Service", length: 6 },
  { key: "opens", label: "Opens", length: 5 },
];

const finalRows: FlapRow[] = [
  { id: "lunch", service: "LUNCH", opens: "12:00" },
  { id: "dinner", service: "DINNER", opens: "18:00" },
  { id: "close", service: "CLOSE", opens: "22:00" },
];

const blankRows: FlapRow[] = finalRows.map((row) => ({ ...row, service: "", opens: "" }));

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
  const reduced = useStandaloneReducedMotion(rootRef);
  const [rows, setRows] = useState<FlapRow[]>(blankRows);

  useEffect(() => {
    if (reduced === null) return undefined;
    const timer = window.setTimeout(() => setRows(finalRows), reduced ? 0 : 150);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <style>{`
          .splitflap-demo .fd-sf { font-size: 30px; }
          .splitflap-demo .fd-sf-board th { font-size: 15px; letter-spacing: 0.1em; }
        `}</style>
        <div className="flex h-full flex-col items-center pt-[16px]">
          <p className="font-mono text-[18px] font-semibold uppercase tracking-[0.04em] text-steel">
            Kitchen hours — walk-ins welcome
          </p>
          <div className="splitflap-demo mt-[14px]">
            {reduced !== null && (
              <FlapBoard
                caption="Kitchen service times"
                columns={columns}
                rows={rows}
              />
            )}
          </div>
        </div>
      </Stage>
    </div>
  );
}
