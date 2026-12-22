"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PriceSortMotion } from "./component";

const stageWidth = 280;
const stageHeight = 154;

const rows = [
  { id: "leeks", name: "Charred leeks", note: "almond cream", price: 7.8 },
  { id: "bread", name: "Tomato bread", note: "olive oil", price: 4.6 },
  { id: "beans", name: "Braised beans", note: "sage, lemon", price: 6.2 },
];

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = outer.current;
    if (!element) return undefined;
    const update = () => setScale(Math.max(0.1, element.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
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
  const systemReducedMotion = useReducedMotion();
  const [inPreview, setInPreview] = useState(false);

  useEffect(() => {
    setInPreview(Boolean(rootRef.current?.closest("[data-preview-item]")));
  }, []);

  useEffect(() => {
    if ((systemReducedMotion !== false && !inPreview) || !rootRef.current) return undefined;
    const root = rootRef.current;
    let stopped = false;
    let armed = false;
    const timers: number[] = [];
    const clickSort = (key: string) => {
      if (!stopped) root.querySelector<HTMLButtonElement>(`[data-sort="${key}"]`)?.click();
    };
    const stop = () => {
      stopped = true;
      timers.forEach(window.clearTimeout);
    };
    const poll = window.setInterval(() => {
      if (armed || root.querySelector('[data-helper="true"]') === null) return;
      armed = true;
      window.clearInterval(poll);
      timers.push(
        window.setTimeout(() => clickSort("price"), 1850),
        window.setTimeout(() => clickSort("menu"), 3550),
        window.setTimeout(() => clickSort("price"), 4950),
        window.setTimeout(stop, 6300),
      );
    }, 80);
    root.addEventListener("pointerdown", stop, true);
    root.addEventListener("keydown", stop, true);
    return () => {
      window.clearInterval(poll);
      stop();
      root.removeEventListener("pointerdown", stop, true);
      root.removeEventListener("keydown", stop, true);
    };
  }, [inPreview, systemReducedMotion]);

  return (
    <Stage>
      <div ref={rootRef} className="flex h-full w-full flex-col bg-paper px-[10px] pt-[7px] text-ink">
        <div className="flex items-center justify-between gap-2 px-[2px]">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] leading-none">Menu</p>
          <p className="text-[10px] font-semibold leading-none text-steel">Served until 22:30</p>
        </div>
        <div className="shelf mt-[5px] flex-1 px-[8px] py-[5px]">
          <PriceSortMotion rows={rows} />
        </div>
      </div>
    </Stage>
  );
}
