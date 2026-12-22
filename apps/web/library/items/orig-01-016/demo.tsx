"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import WaitlistPosition from "./component";

function useReducedMotionPreference() {
  const subscribe = useCallback((onChange: () => void) => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export default function Demo() {
  const [place, setPlace] = useState(5);
  const [insidePreview, setInsidePreview] = useState(false);
  const reduced = useReducedMotionPreference();
  const active = !reduced || insidePreview;

  const attachRoot = useCallback((node: HTMLDivElement | null) => {
    setInsidePreview(Boolean(node?.closest("[data-preview-item]")));
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setInterval(() => {
      setPlace((current) => (current <= 2 ? 5 : current - 1));
    }, 650);
    return () => window.clearInterval(timer);
  }, [active]);

  return (
    <div ref={attachRoot} className="h-full w-full overflow-hidden">
      <WaitlistPosition
        place={place}
        estimatedMinutes={10 + place * 4}
        partySize={2}
        maxPlace={5}
      />
    </div>
  );
}
