"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import PairedPhotoInvitation from "./component";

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

const stayInsidePreview = (event: ReactMouseEvent<HTMLDivElement>) => {
  if (event.target instanceof Element && event.target.closest("a[href^='#']")) event.preventDefault();
};

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .paired-invite section { max-width: none; padding: 0 10px; width: 100%; }
        .paired-invite section > div > div:first-child { padding: 24px !important; }
        .paired-invite h2 { font-size: 34px; line-height: 1.02; }
        .paired-invite h2 + p { margin-top: 8px; font-size: 20px; line-height: 1.2; }
        .paired-invite a { margin-top: 12px; min-height: 44px; padding: 10px 17px; font-size: 18px; line-height: 1.2; white-space: nowrap; }
      `}</style>
      <div className="paired-invite flex h-full items-center justify-center" onClick={stayInsidePreview}>
        <PairedPhotoInvitation
          title="Tea and baklava, together"
          description="A small pairing for two after lunch."
          actionLabel="Save a table"
          actionHref="#tea-and-baklava"
          photos={[
            {
              src: "/library/samples/05.webp",
              alt: "Tea in a tulip glass",
              width: 1200,
              height: 900,
            },
            {
              src: "/library/samples/04.webp",
              alt: "Two pieces of pistachio baklava",
              width: 1200,
              height: 900,
            },
          ]}
        />
      </div>
    </Stage>
  );
}
