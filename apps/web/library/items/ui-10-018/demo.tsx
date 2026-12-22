"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { TextureOverlay } from "./component";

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

const courses = [
  ["Leek soup, toasted seeds", "£8"],
  ["Baked sea bass, lemon", "£18"],
  ["Pistachio baklava", "£7"],
];

export default function Demo() {
  return (
    <Stage>
      <div className="flex h-full items-start justify-center px-5 pt-4">
        <section className="shelf relative h-[274px] w-[508px] overflow-hidden" aria-labelledby="set-menu-title">
          <TextureOverlay texture="paperGrain" />
          <div className="relative z-10 grid h-full grid-cols-[1.35fr_0.65fr]">
            <div className="px-6 py-5">
              <p className="font-mono text-[13px] font-semibold uppercase tracking-[0.04em]">Printed at noon</p>
              <h2 id="set-menu-title" className="display mt-2 text-[32px] leading-none">Set menu</h2>
              <ul className="mt-5 space-y-3">
                {courses.map(([dish, price]) => (
                  <li key={dish} className="flex items-baseline justify-between gap-4 text-[19px] leading-6">
                    <span className="min-w-0">{dish}</span>
                    <span className="shrink-0 tabular-nums">{price}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[16px] leading-5 text-steel">
                Three courses £28. Contains fish, gluten and nuts.
              </p>
            </div>
            <div className="flex items-end border-l border-rail/60 p-5">
              <p className="font-mono text-[13px] font-semibold uppercase leading-5 tracking-[0.04em] text-steel">
                Paper grain
                <br />
                overlay
              </p>
            </div>
          </div>
        </section>
      </div>
    </Stage>
  );
}
