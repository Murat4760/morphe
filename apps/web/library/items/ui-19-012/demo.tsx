"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Component from "./component";

const stageWidth = 320;
const stageHeight = 154;

function useStageScale(rootRef: RefObject<HTMLDivElement | null>) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootRef]);

  return scale;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scale = useStageScale(rootRef);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        <div className="flex h-full items-start justify-center pt-[5px]">
          {container ? (
            <Component
              container={container}
              contentStyle={{ zoom: scale }}
              defaultOpen
              triggerLabel="Pasta extras"
              options={[
                { id: "bread", label: "Extra bread", defaultChecked: true },
                { id: "nut-free", label: "Nut-free sauce" },
              ]}
            />
          ) : null}
        </div>
      </div>
      <div
        ref={setContainer}
        className="pointer-events-none absolute inset-0 [&_[data-slot=dropdown-menu-content]]:pointer-events-auto"
        style={{ transform: "translateZ(0)" }}
      />
    </div>
  );
}
