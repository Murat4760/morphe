"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import WasNowCard from "./component";

const stageWidth = 640;
const stageHeight = 480;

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
      <div className="sale-demo absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

export default function Demo() {
  const keepInPreview = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLElement && event.target.closest("a")) event.preventDefault();
  };

  return (
    <div className="h-full w-full" onClickCapture={keepInPreview}>
      <Stage>
        <style>{`
          .sale-demo article {
            width: 340px;
          }
          .sale-demo article img {
            aspect-ratio: auto;
            height: 172px;
            object-position: 42% 54%;
          }
          .sale-demo article > div:last-child {
            padding: 18px !important;
          }
          .sale-demo article h3 {
            font-size: 27px !important;
            line-height: 1.05 !important;
          }
          .sale-demo article h3 + p {
            margin-top: 10px !important;
            gap: 10px !important;
          }
          .sale-demo article h3 + p span:not(.sr-only) {
            font-size: 28px !important;
            line-height: 1 !important;
          }
          .sale-demo article h3 + p del {
            font-size: 23px !important;
            line-height: 1 !important;
          }
          .sale-demo article > div:first-child > p {
            left: 12px !important;
            top: 12px !important;
            padding: 7px 11px !important;
            font-size: 19px !important;
            line-height: 1 !important;
          }
        `}</style>
        <div className="flex h-full w-full items-start justify-center pt-[38px]">
          <WasNowCard
            name="Crisp leek starter"
            href="#starter"
            imageSrc="/library/samples/11.webp"
            imageAlt="Small plated starter"
            width={1200}
            height={900}
            saveLabel="Save 33%"
            nowPrice="£8.00"
            wasPrice="£12.00"
          />
        </div>
      </Stage>
    </div>
  );
}
