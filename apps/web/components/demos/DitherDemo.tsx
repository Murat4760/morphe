"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PlayControl, Stage, useReducedMotion } from "@/components/demos/demo-kit";
import { DitherShader } from "@/components/demos/vendor/dithercn/dither";

const FIELD = `
float field(vec2 uv, vec2 res, float t) {
  float aspect = res.x / res.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float cloud = fbm(p * 2.4 + vec2(t * 0.06, t * 0.04));
  float r = distance(p, vec2(aspect * 0.5, 0.5));
  float ring = 0.5 + 0.5 * sin(r * 16.0 - t * 1.4);
  return clamp(mix(cloud, ring, 0.4) * (1.1 - r * 0.7), 0.0, 1.0);
}
`;

const vars = { "--dither-ink": "#14181a", "--dither-paper": "#ffffff", "--dither-cell": "3px" } as CSSProperties;

export default function DitherDemo() {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => {
      const state = box.current?.querySelector("[data-state]")?.getAttribute("data-state");
      if (state && state !== "fallback") clearInterval(timer);
      else if (Date.now() - started > 3000) {
        clearInterval(timer);
        setUnsupported(true);
      }
    }, 200);
    return () => clearInterval(timer);
  }, []);

  if (unsupported) {
    return (
      <Stage>
        <p className="text-center text-t16 text-foreground">This demo needs WebGL.</p>
      </Stage>
    );
  }

  return (
    <Stage controls={<PlayControl reduced={reduced} label={playing ? "Pause" : "Play"} onPress={() => setPlaying((p) => !p)} />}>
      <div ref={box} className="relative h-60 w-full max-w-xl overflow-hidden rounded-card border border-rail bg-white" style={vars} role="img" aria-label="A dithered field of clouds and rings">
        <DitherShader field={FIELD} cell={3} animate={playing && !reduced} stillTime={4} className="absolute inset-0" />
      </div>
    </Stage>
  );
}
