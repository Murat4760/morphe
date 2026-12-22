"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import PlateHotspots, { type PlateHotspot } from "./component";

const hotspots: PlateHotspot[] = [
  { id: "kebab", label: "Lamb kebab", note: "charred edges", x: 43, y: 33 },
  { id: "pepper", label: "Roasted pepper", note: "smoky and soft", x: 68, y: 31 },
  { id: "rice", label: "Buttered rice", note: "with vermicelli", x: 18, y: 66 },
  { id: "bread", label: "Warm flatbread", note: "brushed with oil", x: 58, y: 76 },
];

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
  const [activeId, setActiveId] = useState(hotspots[0].id);
  const [insidePreview, setInsidePreview] = useState(false);
  const reduced = useReducedMotionPreference();
  const active = !reduced || insidePreview;

  const attachRoot = useCallback((node: HTMLDivElement | null) => {
    setInsidePreview(Boolean(node?.closest("[data-preview-item]")));
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const first = window.setTimeout(() => setActiveId("rice"), 520);
    const second = window.setTimeout(() => setActiveId("pepper"), 1040);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(second);
    };
  }, [active]);

  return (
    <div ref={attachRoot} className="h-full w-full overflow-hidden">
      <PlateHotspots
        imageSrc="/library/samples/03.webp"
        imageAlt="Lamb kebab with roasted pepper, buttered rice and flatbread"
        imageWidth={1200}
        imageHeight={900}
        hotspots={hotspots}
        activeId={activeId}
        onActiveChange={setActiveId}
      />
    </div>
  );
}
