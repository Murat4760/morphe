"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import CourseTitleRule from "./component";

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

const coldPlates = [
  ["Cucumber, herbs and yoghurt", "£9"],
  ["Cured sea bass with lemon", "£14"],
];

const hotPlates = [
  ["Wood fired chicken, garlic sauce", "£17"],
  ["Baked squash, chestnut and sage", "£15"],
];

function PlateRows({ rows }: { rows: string[][] }) {
  return (
    <ul className="mt-1.5 space-y-1">
      {rows.map(([dish, price]) => (
        <li key={dish} className="flex items-baseline justify-between gap-4 text-[21px] leading-7">
          <span className="min-w-0">{dish}</span>
          <span className="shrink-0 tabular-nums">{price}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Demo() {
  return (
    <Stage>
      <div className="flex h-full items-start justify-center px-5 pt-3">
        <section className="shelf h-[290px] w-[508px] px-6 py-[14px]" aria-labelledby="menu-title">
          <div className="flex items-baseline justify-between gap-4">
            <p className="font-mono text-[14px] font-semibold uppercase tracking-[0.04em]">Tonight’s menu</p>
            <p className="text-[15px] text-steel">Served from 18:00</p>
          </div>
          <h2 id="menu-title" className="sr-only">Tonight’s menu</h2>
          <div className="mt-2 text-[25px] font-semibold leading-7">
            <CourseTitleRule title="Cold plates" />
          </div>
          <PlateRows rows={coldPlates} />
          <div className="mt-2 text-[25px] font-semibold leading-7">
            <CourseTitleRule title="Hot plates" />
          </div>
          <PlateRows rows={hotPlates} />
          <p className="mt-1.5 border-t border-rail pt-1 text-[16px] leading-5 text-steel">
            Fish, gluten and nuts. Ask before ordering.
          </p>
        </section>
      </div>
    </Stage>
  );
}
