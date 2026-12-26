"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import LastOrdersLine from "./component";

const sampleTimes = [
  new Date("2026-12-25T22:50:00Z"),
  new Date("2026-12-25T23:35:00Z"),
  new Date("2026-12-26T00:10:00Z"),
];

function useReducedMotionPreference() {
  const subscribe = useCallback((notify: () => void) => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", notify);
    return () => media.removeEventListener("change", notify);
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export default function Demo() {
  const [stage, setStage] = useState(0);
  const [insidePreview, setInsidePreview] = useState(false);
  const reduced = useReducedMotionPreference();
  const canSelfRun = !reduced || insidePreview;

  const attachRoot = useCallback((node: HTMLDivElement | null) => {
    setInsidePreview(Boolean(node?.closest("[data-preview-item]")));
  }, []);

  useEffect(() => {
    if (!canSelfRun) return undefined;
    const timers = [
      window.setTimeout(() => setStage(1), 3000),
      window.setTimeout(() => setStage(2), 5200),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [canSelfRun]);

  return (
    <div ref={attachRoot} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "20%" }}>
      <LastOrdersLine
        kitchenClose="23:30"
        barClose="00:00"
        nextOpen="12:00"
        time={sampleTimes[stage]}
        timeZone="UTC"
      />
    </div>
  );
}
