"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import "./candle-glow-vignette.css";

export type CandleGlowVignetteProps = {
  children?: ReactNode;
  seed?: number;
  strength?: number;
  paused?: boolean;
  className?: string;
  contentClassName?: string;
};

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export default function CandleGlowVignette({
  children,
  seed = 1,
  strength = 1,
  paused = false,
  className = "",
  contentClassName = "",
}: CandleGlowVignetteProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setStill(paused || (media.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [paused]);

  useEffect(() => {
    if (still === null) return undefined;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!root || !canvas || !context) return undefined;

    let frame = 0;
    let visible = true;
    let width = 1;
    let height = 1;
    const amount = clamp(strength, 0, 1);
    const offset = (seed % 97) * 0.173;

    const paint = (time: number) => {
      const phase = still ? 0 : time / 1000 + offset;
      const wave =
        Math.sin(phase * 0.9) * 0.44 +
        Math.sin(phase * 1.73 + 1.9) * 0.34 +
        Math.sin(phase * 3.1 + 4.4) * 0.22;
      const power = clamp(0.79 + wave * 0.13 * amount, 0.58, 0.96);
      const swayX = still ? 0 : Math.sin(phase * 0.53 + 0.8) * width * 0.006;
      const swayY = still ? 0 : Math.sin(phase * 0.71 + 2.6) * height * 0.004;
      const cx = width * 0.5 + swayX;
      const cy = height * 0.57 + swayY;
      const radius = Math.max(width, height) * 0.82;

      context.clearRect(0, 0, width, height);
      context.fillStyle = "#14181a";
      context.fillRect(0, 0, width, height);

      const pool = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
      pool.addColorStop(0, `rgba(242, 194, 0, ${0.42 * power})`);
      pool.addColorStop(0.24, `rgba(242, 194, 0, ${0.24 * power})`);
      pool.addColorStop(0.52, `rgba(242, 194, 0, ${0.08 * power})`);
      pool.addColorStop(0.78, "rgba(20, 24, 26, 0.38)");
      pool.addColorStop(1, "rgba(0, 0, 0, 0.92)");
      context.fillStyle = pool;
      context.fillRect(0, 0, width, height);

      const core = context.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.28);
      core.addColorStop(0, `rgba(238, 240, 236, ${0.18 * power})`);
      core.addColorStop(0.45, `rgba(242, 194, 0, ${0.16 * power})`);
      core.addColorStop(1, "rgba(242, 194, 0, 0)");
      context.fillStyle = core;
      context.fillRect(0, 0, width, height);

      const edge = context.createRadialGradient(width * 0.5, height * 0.48, Math.min(width, height) * 0.24, width * 0.5, height * 0.5, radius * 0.88);
      edge.addColorStop(0, "rgba(0, 0, 0, 0)");
      edge.addColorStop(0.68, "rgba(0, 0, 0, 0.3)");
      edge.addColorStop(1, "rgba(0, 0, 0, 0.86)");
      context.fillStyle = edge;
      context.fillRect(0, 0, width, height);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, root.clientWidth);
      height = Math.max(1, root.clientHeight);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint(performance.now());
    };

    const tick = (time: number) => {
      frame = 0;
      paint(time);
      if (!still && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      wake();
    });
    resizeObserver.observe(root);

    const intersectionObserver = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) wake();
    });
    intersectionObserver.observe(root);

    const handleVisibility = () => {
      if (!document.hidden) wake();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    resize();
    wake();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [still, seed, strength]);

  return (
    <div ref={rootRef} className={`candle-glow-vignette ${className}`.trim()} data-motion={still ? "still" : "moving"}>
      <canvas ref={canvasRef} className="candle-glow-canvas" aria-hidden="true" />
      <div className={`candle-glow-content ${contentClassName}`.trim()}>{children}</div>
    </div>
  );
}
