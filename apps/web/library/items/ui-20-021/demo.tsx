"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import BakeryStockRow from "./component";

const stageWidth = 560;
const stageHeight = 420;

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
        .bakery-stock-row > div:last-child { padding: 22px; }
        .bakery-stock-row h3 a { font-size: 28px; line-height: 1.15; }
        .bakery-stock-row .flex-col > p:nth-of-type(1) { margin-top: 8px; font-size: 28px; line-height: 1.18; }
        .bakery-stock-row .flex-col > p:nth-of-type(2) { margin-top: 20px; font-size: 28px; line-height: 1.15; }
        .bakery-stock-row .flex-col > p:nth-of-type(3) { padding-top: 20px; font-size: 32px; line-height: 1.1; }
      `}</style>
      <div
        className="flex h-full w-full items-start justify-center px-1 pt-6"
        onClickCapture={(event) => {
          if ((event.target as Element).closest("a")) event.preventDefault();
        }}
      >
        <div className="bakery-stock-row w-full max-w-[548px]">
          <BakeryStockRow
            name="Seeded sourdough"
            description="Crisp crust."
            stock="Sample batch: 4 left"
            price="£6.50"
            href="#bakery"
            imageSrc="/library/samples/09.webp"
            imageAlt="A round seeded sourdough loaf"
            width={1200}
            height={900}
          />
        </div>
      </div>
    </Stage>
  );
}
