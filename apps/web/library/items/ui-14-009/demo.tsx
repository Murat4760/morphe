"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import PhotoBooth from "./component";

const stageWidth = 320;
const stageHeight = 176;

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
  return (
    <Stage>
      <div className="flex h-full items-center justify-center">
        <PhotoBooth
          collections={[
            { src: "/library/samples/04.webp", alt: "Two pieces of pistachio baklava" },
            { src: "/library/samples/05.webp", alt: "Tea in a tulip glass" },
          ]}
        />
      </div>
    </Stage>
  );
}
