"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import OfflineMenuCopy from "./component";

const stageWidth = 640;
const stageHeight = 340;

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
          <section className="shelf w-[92cqw] p-[2.5cqw]" aria-label="Offline menu demo">
            <div className="flex items-start justify-between gap-[2cqw]">
              <div className="min-w-0">
                <h1 className="display m-0 text-[5.5cqw] leading-none">Menu copy</h1>
                <p className="m-0 mt-[0.8cqw] text-[2.9cqw] font-semibold leading-none text-steel">
                  Demo simulated · nothing is stored
                </p>
              </div>
              <p className="m-0 shrink-0 text-[2.9cqw] font-bold leading-none text-steel">42 dishes</p>
            </div>
            <div className="mt-[2cqw] text-[clamp(10px,3.55cqw,22px)]">
              <OfflineMenuCopy
                initialKept
                autoAction="update"
                busyMilliseconds={2100}
                sizeLabel="2.4 MB"
                updatedLabel="24 Dec, 18:00"
              />
            </div>
            <p className="m-0 mt-[1.6cqw] border-t border-rail pt-[1.2cqw] text-[3cqw] font-medium leading-[1.15] text-steel">
              Photos, prices and allergen notes stay readable when the connection drops.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
