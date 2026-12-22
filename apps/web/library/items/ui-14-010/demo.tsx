"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import TiltedCover from "./component";

const stageWidth = 560;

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
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: 420, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const openTimer = window.setTimeout(() => setOpen(true), 2200);
    const closeTimer = window.setTimeout(() => setOpen(false), 4300);
    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(closeTimer);
    };
  }, []);

  return (
    <Stage>
      <div className="flex h-[308px] items-center justify-center gap-7 px-5">
        <div className="w-[230px]">
          <p className="font-mono text-[20px] font-semibold uppercase leading-none tracking-wide text-steel">From the oven</p>
          <h2 className="display mt-3 text-[38px] leading-none">Morning bread</h2>
          <p className="mt-3 text-[20px] leading-tight text-steel">Baked at 07:00. Slice it at the table.</p>
        </div>
        <TiltedCover
          open={open}
          image={{
            src: "/library/samples/09.webp",
            alt: "A round loaf of sourdough bread",
            width: 1200,
            height: 900,
          }}
        >
          <div className="flex h-full flex-col justify-end bg-white p-3 text-ink">
            <p className="text-[20px] font-semibold leading-none">Sourdough</p>
            <p className="mt-2 text-[18px] leading-tight text-steel">Baked at 07:00</p>
          </div>
        </TiltedCover>
      </div>
    </Stage>
  );
}
