"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import WinterHolidayDoodles from "./component";

const stageWidth = 640;
const stageHeight = 380;

function useStageZoom(frameRef: RefObject<HTMLDivElement | null>) {
  const [zoom, setZoom] = useState(1);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    const update = () => {
      const rect = frame.getBoundingClientRect();
      if (rect.width && rect.height) setZoom(Math.min(rect.width / stageWidth, rect.height / stageHeight));
    };
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [frameRef]);

  return zoom;
}

export default function Demo() {
  const frameRef = useRef<HTMLDivElement>(null);
  const zoom = useStageZoom(frameRef);

  return (
    <div className="@container h-full w-full overflow-hidden bg-paper pb-[56px] text-ink" style={{ containerType: "size" }}>
      <div ref={frameRef} className="flex h-full items-center justify-center">
        <div
          className="@container flex flex-none items-center justify-center"
          style={{ width: stageWidth, height: stageHeight, zoom }}
        >
          <section className="shelf w-[92cqw] p-[2.2cqw]" aria-label="Winter menu illustration">
            <div className="flex items-baseline justify-between gap-[2cqw]">
              <div className="min-w-0">
                <h1 className="display m-0 truncate text-[5.4cqw] leading-none">Winter table</h1>
                <p className="m-0 mt-[0.7cqw] text-[2.9cqw] font-semibold leading-none text-steel">
                  Seasonal drawings for the holiday menu
                </p>
              </div>
              <p className="m-0 shrink-0 text-[2.9cqw] font-bold leading-none text-steel">1-24 Dec</p>
            </div>
            <WinterHolidayDoodles className="mt-[1.2cqw] text-[clamp(9px,3.4cqw,22px)]" />
            <div className="mt-[1.1cqw] flex items-baseline justify-between gap-[2cqw] border-t border-rail pt-[1cqw]">
              <p className="m-0 min-w-0 truncate text-[3.2cqw] font-semibold leading-none">Ginger biscuit, spiced cream</p>
              <p className="display m-0 shrink-0 text-[4.2cqw] leading-none">₺95</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
