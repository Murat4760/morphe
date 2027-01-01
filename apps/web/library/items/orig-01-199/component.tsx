"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import "./flour-dust-surface.css";

export type FlourDustSurfaceProps = {
  children?: ReactNode;
  density?: number;
  autoDemo?: boolean;
  className?: string;
};

type Particle = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  stretch: number;
  angle: number;
  seed: number;
  central: boolean;
  clear: number;
  hold: number;
  settle: number;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export default function FlourDustSurface({
  children,
  density = 1,
  autoDemo = false,
  className = "",
}: FlourDustSurfaceProps) {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wipeRef = useRef<((x: number, y: number, radius?: number) => void) | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  useEffect(() => {
    if (reduced === null) return undefined;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!root || !canvas || !context) return undefined;

    let width = 1;
    let height = 1;
    let particles: Particle[] = [];
    let raf = 0;
    let last = 0;
    let autoActive = autoDemo && !reduced;
    const autoStart = performance.now() + 250;

    const build = () => {
      width = Math.max(1, root.clientWidth);
      height = Math.max(1, root.clientHeight);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const random = mulberry32(910199);
      const count = Math.max(70, Math.round(((width * height) / 700) * Math.max(0.35, density)));
      particles = [];
      for (let index = 0; index < count; index += 1) {
        const x = random();
        const y = random();
        const centralX = (x - 0.5) / 0.35;
        const centralY = (y - 0.5) / 0.22;
        const central = centralX * centralX + centralY * centralY < 1;
        if (!reduced && central && random() < 0.42) continue;
        const large = index % 13 === 0;
        particles.push({
          x,
          y,
          radius: large ? 2.1 + random() * 2.3 : 0.45 + random() * 1.15,
          alpha: large ? 0.07 + random() * 0.06 : 0.13 + random() * 0.19,
          stretch: large ? 2.2 + random() * 1.5 : 1.1 + random() * 1.2,
          angle: random() * Math.PI,
          seed: random(),
          central,
          clear: 0,
          hold: 0,
          settle: 6.5 + random() * 4.5,
        });
      }
    };

    const render = (dt: number) => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = "rgb(238 240 236)";
      let moving = false;
      for (const particle of particles) {
        if (reduced && particle.central) continue;
        if (particle.clear > 0) {
          moving = true;
          particle.hold -= dt;
          if (particle.hold <= 0) {
            particle.clear = Math.max(0, particle.clear - dt / particle.settle);
          }
        }
        const cover = 1 - particle.clear;
        if (cover <= 0.01) continue;
        context.globalAlpha = particle.alpha * cover;
        context.beginPath();
        context.ellipse(
          particle.x * width,
          particle.y * height,
          particle.radius * particle.stretch,
          particle.radius,
          particle.angle,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
      context.globalAlpha = 1;
      return moving;
    };

    const wipe = (x: number, y: number, radius = 36) => {
      if (reduced) return;
      for (const particle of particles) {
        const dx = particle.x * width - x;
        const dy = particle.y * height - y;
        const distance = Math.hypot(dx, dy);
        if (distance > radius) continue;
        const edge = 1 - distance / radius;
        particle.clear = Math.max(particle.clear, Math.min(1, 0.58 + edge * 0.42));
        particle.hold = 1.6 + particle.seed * 2.8;
      }
    };

    const wake = () => {
      if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, Math.max(0.001, (now - last) / 1000)) : 1 / 60;
      last = now;

      if (autoActive) {
        const cycle = (((now - autoStart) / 3400) % 1 + 1) % 1;
        if (cycle < 0.52) {
          const progress = cycle / 0.52;
          const x = width * (0.18 + progress * 0.64);
          const y = height * (0.49 + Math.sin(progress * Math.PI * 2) * 0.055);
          wipe(x, y, 50);
        }
      }

      const moving = render(dt);
      if (moving || autoActive) wake();
    };

    const resize = () => {
      build();
      render(0);
      wake();
    };

    wipeRef.current = (x, y, radius = 36) => {
      wipe(x, y, radius);
      wake();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(root);
    resize();

    return () => {
      wipeRef.current = null;
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [autoDemo, density, reduced]);

  const handlePointer = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (reduced) return;
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      wipeRef.current?.(
        event.clientX - rect.left,
        event.clientY - rect.top,
        event.pointerType === "touch" ? 46 : 36,
      );
    },
    [reduced],
  );

  return (
    <section
      ref={rootRef}
      className={`fds ${className}`.trim()}
      onPointerDown={handlePointer}
      onPointerMove={handlePointer}
    >
      <div className="fds-counter" aria-hidden="true" />
      <div className="fds-content">{children}</div>
      <canvas ref={canvasRef} className="fds-canvas" aria-hidden="true" />
    </section>
  );
}
