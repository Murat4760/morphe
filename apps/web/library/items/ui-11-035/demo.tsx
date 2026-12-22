"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Backlight } from "./component";

const stageWidth = 280;
const stageHeight = 154;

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
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-ink text-paper">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    <Stage>
      <div className="flex h-full w-full items-center justify-center bg-ink px-4 py-3 text-paper">
        <figure className="w-[176px]">
          <Backlight blur={14}>
            <img
              alt="Baked fish with lemon and tomato"
              className="aspect-[16/9] w-full rounded-lg object-cover"
              height={900}
              src="/library/samples/02.webp"
              width={1200}
            />
          </Backlight>
          <figcaption className="mt-2 flex items-baseline justify-between gap-3 text-[11px] leading-none">
            <span className="font-semibold">Baked sea bass</span>
            <span className="shrink-0 text-paper/75">£18 · fish</span>
          </figcaption>
        </figure>
      </div>
    </Stage>
  );
}
