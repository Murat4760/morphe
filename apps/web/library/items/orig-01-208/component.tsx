"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import "./citrus-slice-drift.css";

export type CitrusSliceDriftProps = {
  seed?: string | number;
  count?: number;
  paused?: boolean;
  className?: string;
};

type CitrusKind = "lemon" | "orange" | "lime";

type SlicePlacement = {
  kind: CitrusKind;
  x: number;
  y: number;
  size: number;
  opacity: number;
  rotation: number;
  driftX: number;
  driftY: number;
  turn: number;
  duration: number;
  delay: number;
};

const kinds: CitrusKind[] = ["lemon", "orange", "lime"];

const citrusColors: Record<CitrusKind, string> = {
  lemon: "color-mix(in srgb, var(--color-plate) 84%, var(--color-white))",
  orange: "color-mix(in srgb, var(--color-plate) 58%, var(--color-ink))",
  lime: "color-mix(in srgb, var(--color-plate) 34%, var(--color-steel))",
};

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function seedNumber(seed: string | number) {
  if (typeof seed === "number" && Number.isFinite(seed)) return seed >>> 0;
  const text = String(seed);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619) >>> 0;
  }
  return hash || 1;
}

function placementsFor(seed: string | number, count: number): SlicePlacement[] {
  let state = seedNumber(seed);
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };

  return Array.from({ length: Math.max(4, Math.min(18, Math.round(count))) }, (_, index) => {
    const side = index % 4;
    const depth = 0.45 + random() * 0.65;
    const along = random();
    const inset = random();
    let x = 0;
    let y = 0;

    if (side === 0) {
      x = 2 + inset * 14;
      y = 7 + along * 78;
    } else if (side === 1) {
      x = 82 + inset * 14;
      y = 7 + along * 78;
    } else if (side === 2) {
      x = 24 + along * 52;
      y = 2 + inset * 15;
    } else {
      x = 20 + along * 58;
      y = 79 + inset * 14;
    }

    const direction = random() > 0.5 ? 1 : -1;
    return {
      kind: kinds[(index + Math.floor(random() * kinds.length)) % kinds.length],
      x,
      y,
      size: 7.5 + depth * 5.5,
      opacity: 0.32 + depth * 0.34,
      rotation: -30 + random() * 60,
      driftX: direction * (16 + depth * 24),
      driftY: (random() > 0.5 ? 1 : -1) * (10 + depth * 20),
      turn: direction * (8 + random() * 18),
      duration: 22 + (1.15 - depth) * 16 + random() * 7,
      delay: -random() * 24,
    };
  });
}

function CitrusSymbols({ prefix }: { prefix: string }) {
  return (
    <svg aria-hidden="true" className="citrus-symbol-source" focusable="false" height="0" width="0">
      <defs>
        <symbol id={`${prefix}-lemon`} viewBox="-24 -16 48 32">
          <path d="M-19 0C-13-10 9-11 19 0C9 11-13 10-19 0Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2.8" />
          <path d="M-11 0H12M-5-5L-2 5M3-5L1 5M10-3L7 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.9" />
          <path d="M-17-2C-19-5-20-7-22-8" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
        </symbol>
        <symbol id={`${prefix}-orange`} viewBox="-24 -16 48 32">
          <circle cx="0" cy="0" fill="none" r="12.5" stroke="currentColor" strokeWidth="2.8" />
          <circle cx="0" cy="0" fill="none" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M0-9V9M-8-4.5L8 4.5M8-4.5L-8 4.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
          <path d="M1-12C2-15 5-16 8-16" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
        </symbol>
        <symbol id={`${prefix}-lime`} viewBox="-24 -16 48 32">
          <circle cx="0" cy="0" fill="none" r="10.5" stroke="currentColor" strokeWidth="2.8" />
          <circle cx="0" cy="0" fill="none" r="7.2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M0-7V7M-6-3.5L6 3.5M6-3.5L-6 3.5M-7 0H7" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.55" />
          <path d="M-2-10C-5-13-8-13-11-12" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
        </symbol>
      </defs>
    </svg>
  );
}

function useMotionMode(rootRef: React.RefObject<HTMLDivElement | null>, paused: boolean) {
  const [still, setStill] = useState<boolean | null>(null);

  useIsomorphicLayoutEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setStill(paused || (query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [paused, rootRef]);

  return still;
}

export default function CitrusSliceDrift({
  seed = "citrus",
  count = 10,
  paused = false,
  className = "",
}: CitrusSliceDriftProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const still = useMotionMode(rootRef, paused);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const slices = useMemo(() => placementsFor(seed, count), [seed, count]);

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const motion = still === true ? "still" : visible ? "full" : "paused";

  return (
    <div aria-hidden="true" className={`citrus-drift ${className}`.trim()} data-motion={motion} ref={rootRef}>
      <CitrusSymbols prefix={id} />
      {slices.map((slice, index) => {
        const style = {
          color: citrusColors[slice.kind],
          left: `${slice.x}%`,
          opacity: slice.opacity,
          top: `${slice.y}%`,
          width: `${slice.size}%`,
          "--citrus-delay": `${slice.delay}s`,
          "--citrus-drift-x": `${slice.driftX}%`,
          "--citrus-drift-y": `${slice.driftY}%`,
          "--citrus-duration": `${slice.duration}s`,
          "--citrus-rotation": `${slice.rotation}deg`,
          "--citrus-turn": `${slice.turn}deg`,
        } as CSSProperties;
        return (
          <svg className="citrus-slice" key={`${slice.kind}-${index}`} style={style} viewBox="-24 -16 48 32">
            <use href={`#${id}-${slice.kind}`} />
          </svg>
        );
      })}
    </div>
  );
}
