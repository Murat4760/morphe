"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { LensClock } from "./component";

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

const fixedTime = new Date(2026, 0, 1, 19, 30);

function openStatus(now: Date) {
  const day = now.getDay();
  const hour = now.getHours() + now.getMinutes() / 60;
  if (day === 1) return "Closed today · back Tuesday";
  if (hour >= 12 && hour < 23) return "Open now · kitchen till 23:00";
  return "Closed · opens at 12:00";
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const update = () => setStatus(openStatus(new Date()));
    update();
    const interval = window.setInterval(update, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full flex-col items-center justify-center overflow-hidden bg-paper px-[5%] pb-[20%] text-ink"
    >
      {reducedFrame !== null && (
        <LensClock
          theme="dark"
          time={reducedFrame ? fixedTime : undefined}
          className="w-[34cqw]"
        />
      )}
      <p className="mt-[2cqw] text-[4.2cqw] font-medium leading-tight text-ink">{status}</p>
      <p className="mt-[0.8cqw] text-[3.6cqw] leading-tight text-steel">Tue–Sun · 12:00–23:00</p>
    </div>
  );
}
