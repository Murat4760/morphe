"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import TeamPicksRow from "./component";

function usePreviewMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAllowed(!media.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

const order = ["grill", "pastry", "floor"];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const motionAllowed = usePreviewMotion(rootRef);
  const [activeId, setActiveId] = useState<string | null>(null);
  const shownId = activeId ?? (motionAllowed === false ? "pastry" : "grill");

  const stopAutoDemo = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  };

  useEffect(() => {
    if (motionAllowed !== true) return undefined;
    timersRef.current = order.map((id, index) => window.setTimeout(() => setActiveId(id), 240 + index * 380));
    return stopAutoDemo;
  }, [motionAllowed]);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden pb-[18%]" onKeyDown={stopAutoDemo} onPointerDown={stopAutoDemo} onPointerEnter={stopAutoDemo}>
      <TeamPicksRow activeId={shownId} onActiveChange={setActiveId} />
    </div>
  );
}
