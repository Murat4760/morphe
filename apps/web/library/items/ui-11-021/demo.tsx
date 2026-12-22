"use client";

import { useEffect, useRef, useState } from "react";
import type { COBEOptions } from "cobe";

import { Globe } from "./component";

const config: COBEOptions = {
  width: 800,
  height: 800,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.3,
  dark: 0,
  diffuse: 0.4,
  mapSamples: 16000,
  mapBrightness: 6,
  baseColor: [0.9, 0.92, 0.9],
  markerColor: [0.08, 0.09, 0.1],
  opacity: 1,
  mapBaseBrightness: 0.02,
  glowColor: [1, 1, 1],
  markers: [
    { location: [41.0082, 28.9784], size: 0.1 },
    { location: [37.3891, -5.9845], size: 0.08 },
    { location: [38.4237, 27.1428], size: 0.07 },
    { location: [37.0662, 37.3833], size: 0.07 },
    { location: [35.1856, 33.3823], size: 0.06 },
    { location: [10.8505, 76.2711], size: 0.08 },
    { location: [-1.2921, 36.8219], size: 0.06 },
  ],
};

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div ref={rootRef} className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="relative mx-auto -mt-[4cqw] aspect-square h-full">
        {reducedFrame !== null && <Globe config={config} autoRotate={!reducedFrame} />}
      </div>
    </div>
  );
}
