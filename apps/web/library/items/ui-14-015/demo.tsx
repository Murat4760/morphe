"use client";

import { BookOpen, Clock3 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import SpeedDial from "./component";

const stageWidth = 640;
const stageHeight = 352;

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
  const reduced = useStandaloneReducedMotion(rootRef);
  const [note, setNote] = useState("Open tonight from 17:00.");

  useEffect(() => {
    if (reduced === null) return undefined;
    let blurTimer = 0;
    const timer = window.setTimeout(() => {
      rootRef.current?.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')?.click();
      blurTimer = window.setTimeout(() => {
        const active = document.activeElement;
        if (active instanceof HTMLElement && rootRef.current?.contains(active)) active.blur();
      }, 120);
    }, reduced ? 80 : 1050);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(blurTimer);
    };
  }, [reduced]);

  if (reduced === null) return <div ref={rootRef} className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="h-full w-full">
      <Stage>
        <section className="flex h-full items-center px-10" aria-labelledby="dial-heading">
          <div className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-8 rounded-[12px] border border-rail bg-white p-7 shadow-[0_16px_40px_rgb(20_24_26/0.08)]">
            <div className="min-w-0">
              <p className="m-0 font-mono text-[13px] font-semibold uppercase tracking-[0.1em] text-steel">Plan tonight</p>
              <h2 id="dial-heading" className="m-0 mt-2 font-display text-[34px] font-semibold leading-none tracking-[-0.02em]">
                Dinner service
              </h2>
              <p className="m-0 mt-3 max-w-[31ch] text-[16px] leading-snug text-steel">
                Tables from 17:00 to 22:30. The kitchen answers on 000 000 0000.
              </p>
              <p className="m-0 mt-4 text-[15px] font-semibold" role="status">{note}</p>
            </div>
            <div className="flex min-w-[190px] items-center justify-start">
              <SpeedDial
                direction="right"
                triggerLabel="Open hours and menu actions"
                actionButtons={[
                  {
                    key: "hours",
                    label: "Opening hours",
                    icon: <Clock3 />,
                    action: () => setNote("Tuesday to Sunday, 17:00 to 23:00."),
                  },
                  {
                    key: "menu",
                    label: "Dinner menu",
                    icon: <BookOpen />,
                    action: () => setNote("Menu: baked hake £19, rice salad £9."),
                  },
                ]}
              />
            </div>
          </div>
        </section>
      </Stage>
    </div>
  );
}
