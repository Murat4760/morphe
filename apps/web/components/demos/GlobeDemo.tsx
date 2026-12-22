"use client";

import { useEffect, useRef, useState } from "react";
import { PlayControl, Stage, useReducedMotion } from "@/components/demos/demo-kit";
import { Globe } from "@/components/demos/vendor/magic-ui/globe";
import type { COBEOptions } from "cobe";

const CONFIG: COBEOptions = {
  width: 800,
  height: 800,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.3,
  dark: 0,
  diffuse: 0.4,
  mapSamples: 16000,
  mapBrightness: 1.2,
  baseColor: [1, 1, 1],
  markerColor: [0.08, 0.09, 0.1],
  glowColor: [1, 1, 1],
  markers: [
    { location: [41.0082, 28.9784], size: 0.08 },
    { location: [40.7128, -74.006], size: 0.06 },
    { location: [35.6895, 139.6917], size: 0.06 },
    { location: [-33.8688, 151.2093], size: 0.05 },
  ],
  context: { preserveDrawingBuffer: true },
};

type Phase = "prep" | "playing" | "still" | "unsupported";
type Look = "healthy" | "dark" | "empty";

function look(canvas: HTMLCanvasElement | null | undefined, url: string): Promise<Look> {
  return new Promise((resolve) => {
    if (!canvas) return resolve("empty");
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      const size = 64;
      c.width = c.height = size;
      const ctx = c.getContext("2d");
      if (!ctx) return resolve("empty");
      ctx.drawImage(img, 0, 0, size, size);
      const d = ctx.getImageData(size / 4, size / 4, size / 2, size / 2).data;
      let n = 0;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue;
        n++;
        sum += (d[i] + d[i + 1] + d[i + 2]) / 3;
      }
      resolve(n === 0 ? "empty" : sum / n < 100 ? "dark" : "healthy");
    };
    img.onerror = () => resolve("empty");
    img.src = url;
  });
}

export default function GlobeDemo() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("prep");
  const [snap, setSnap] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const capture = async (): Promise<Look> => {
    const canvas = box.current?.querySelector("canvas");
    const url = canvas?.toDataURL("image/png");
    if (!url) return "empty";
    const result = await look(canvas, url);
    if (result === "healthy") setSnap(url);
    return result;
  };

  useEffect(() => {
    if (phase !== "prep") return;
    let tries = 0;
    let cancelled = false;
    const tick = async () => {
      const result = await capture();
      if (cancelled) return;
      if (result === "healthy") setPhase("still");
      else if (result === "dark" || ++tries >= 6) setPhase("unsupported");
      else timer = setTimeout(tick, 250);
    };
    let timer = setTimeout(tick, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [phase]);

  const toggle = async () => {
    if (phase === "playing") {
      const result = await capture();
      setPhase(result === "healthy" ? "still" : "unsupported");
    } else setPhase("playing");
  };

  if (phase === "unsupported") {
    return (
      <Stage>
        <p className="text-center text-t16 text-foreground">This demo needs WebGL with hardware acceleration.</p>
      </Stage>
    );
  }

  return (
    <Stage controls={<PlayControl reduced={reduced} label={phase === "playing" ? "Pause" : "Play"} onPress={toggle} />}>
      <div ref={box} className="relative aspect-square w-full max-w-[320px]">
        {(phase === "prep" || phase === "playing") && (
          <div className={phase === "prep" ? "invisible" : ""}>
            <Globe config={CONFIG} />
          </div>
        )}
        {phase === "still" && snap && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={snap} alt="A globe with four city markers" className="absolute inset-0 size-full" />
        )}
      </div>
    </Stage>
  );
}
