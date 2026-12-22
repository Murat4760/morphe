"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { LuWheat, LuWine } from "react-icons/lu";
import { ListStack } from "./component";

const stageWidth = 280;
const stageHeight = 154;

function useStageScale(rootRef: RefObject<HTMLDivElement | null>) {
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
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

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const scale = useStageScale(rootRef);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timer = window.setTimeout(() => {
      rootRef.current?.querySelector<HTMLButtonElement>("button")?.click();
    }, 520);
    return () => window.clearTimeout(timer);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        <ListStack
          items={[
            { id: "bread", title: "Bread class", location: "Restaurant kitchen", date: "14 Mar", icon: LuWheat },
            { id: "wine", title: "Wine tasting", location: "Cellar table", date: "21 Mar", icon: LuWine },
          ]}
        />
      </div>
    </div>
  );
}
