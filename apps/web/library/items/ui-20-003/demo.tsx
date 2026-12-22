"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import RoomFactStrip from "./component";

const stageWidth = 280;
const stageHeight = 210;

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
        .room-fact-demo { width: 248px; margin: 8px auto 0; }
        .room-fact-demo img { aspect-ratio: auto; height: 60px; object-position: center 48%; }
        .room-fact-demo article > div { padding: 8px 10px 9px; }
        .room-fact-demo article > div > p { font-size: 20px; line-height: 1; }
        .room-fact-demo h3 { margin-top: 2px; font-size: 11px; line-height: 1.1; }
        .room-fact-demo dl { margin-top: 5px; gap: 10px; padding-top: 5px; font-size: 10px; line-height: 1; }
        .room-fact-demo dt { font-size: 8.5px; line-height: 1; }
        .room-fact-demo dd { margin-top: 2px; font-size: 10.5px; line-height: 1; white-space: nowrap; }
      `}</style>
      <div className="room-fact-demo">
        <RoomFactStrip
        price="£180"
        title="Private dining room"
        href="#private-dining"
        facts={[
          { label: "Capacity", value: "10 seats" },
          { label: "Tables", value: "2 round" },
          { label: "Floor", value: "28 m²" },
        ]}
        imageSrc="/library/samples/06.webp"
        width={1200}
        height={900}
        />
      </div>
    </Stage>
  );
}
