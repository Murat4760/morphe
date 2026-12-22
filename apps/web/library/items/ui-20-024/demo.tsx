"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import VerticalStorySplit from "./component";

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

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .story-split-demo section > div { max-width: none; padding: 16px 14px 0; }
        .story-split-demo h2 { font-size: 32px; line-height: 1.05; letter-spacing: -0.02em; text-wrap: balance; }
        .story-split-demo p { margin-top: 10px; font-size: 21px; line-height: 1.25; }
        .story-split-demo img { width: 100%; height: 88px; object-fit: cover; border-radius: 6px; }
        .story-split-demo .space-y-4 > * + * { margin-top: 12px; }
      `}</style>
      <div className="flex h-full items-start justify-center bg-white">
        <div className="story-split-demo w-full">
        <VerticalStorySplit
          title="Fire at the centre of the room"
          description="Our oven burns oak all day. Pizzas blister in two minutes, vegetables roast slowly, and bread comes out warm."
          imageSrc="/library/samples/07.webp"
          imageAlt="Pizza in a wood-fired oven"
          width={1200}
          height={900}
        />
        </div>
      </div>
    </Stage>
  );
}
