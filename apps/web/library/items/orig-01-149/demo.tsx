"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import RoomThroughDay from "./component";

type MotionMode = "unknown" | "full" | "still";

function usePreviewMotion(rootRef: RefObject<HTMLDivElement | null>): MotionMode {
  const [mode, setMode] = useState<MotionMode>("unknown");

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const inPreview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      setMode(!query.matches || inPreview ? "full" : "still");
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return mode;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionMode = usePreviewMotion(rootRef);
  const [hour, setHour] = useState(9);
  const interacted = useRef(false);

  const changeHour = (next: number, automatic = false) => {
    if (!automatic) interacted.current = true;
    setHour(next);
  };

  useEffect(() => {
    if (motionMode !== "full") return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!interacted.current) changeHour(13, true);
      }, 430),
      window.setTimeout(() => {
        if (!interacted.current) changeHour(20, true);
      }, 1040),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [motionMode]);

  return (
    <div ref={rootRef} className="h-full w-full pb-14">
      <RoomThroughDay
        src="/library/samples/06.webp"
        alt="Dining room tables set for dinner"
        width={1200}
        height={900}
        value={hour}
        onValueChange={(next) => changeHour(next)}
      />
    </div>
  );
}
