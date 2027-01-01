"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";

import "./moka-pot-progress.css";

export type MokaPotProgressProps = {
  value?: number;
  label?: string;
  title?: string;
  detail?: string;
  className?: string;
};

type MotionMode = "unknown" | "full" | "reduced-play" | "reduced-still";

const upperPath = "M27 23 L73 23 L80 66 L20 66 Z";
const lowerPath = "M22 72 L78 72 L85 112 L15 112 Z";

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function ease(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function useMokaMotionMode(rootRef: RefObject<HTMLElement | null>) {
  const [mode, setMode] = useState<MotionMode>("unknown");

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (!query.matches) {
        setMode("full");
        return;
      }
      setMode(rootRef.current?.closest("[data-preview-item]") ? "reduced-play" : "reduced-still");
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return mode;
}

function phaseFor(progress: number) {
  if (progress < 0.3) return "Water warming";
  if (progress < 0.58) return "Coffee climbing";
  return "Top filling";
}

export default function MokaPotProgress({
  value,
  label = "Coffee progress",
  title = "Stovetop coffee",
  detail = "Water warms, coffee climbs, the top fills.",
  className = "",
}: MokaPotProgressProps) {
  const rootRef = useRef<HTMLElement>(null);
  const mode = useMokaMotionMode(rootRef);
  const [loopProgress, setLoopProgress] = useState(0);
  const [onScreen, setOnScreen] = useState(true);
  const controlled = typeof value === "number" && Number.isFinite(value);
  const clipId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      setOnScreen(Boolean(entry?.isIntersecting));
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (controlled) return undefined;
    if (mode === "reduced-still") {
      setLoopProgress(0.5);
      return undefined;
    }
    if ((mode !== "full" && mode !== "reduced-play") || !onScreen) return undefined;

    let frame = 0;
    const started = performance.now();
    const duration = 5600;
    const tick = (now: number) => {
      const cycle = ((now - started) % duration) / duration;
      let next: number;
      if (cycle < 0.62) next = ease(cycle / 0.62);
      else if (cycle < 0.78) next = 1;
      else next = 1 - ease((cycle - 0.78) / 0.22);
      if (mode === "reduced-play") next = Math.round(next * 4) / 4;
      setLoopProgress(next);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [controlled, mode, onScreen]);

  const progress = typeof value === "number" && Number.isFinite(value) ? clamp01(value / 100) : loopProgress;
  const percent = Math.round(progress * 100);
  const warm = clamp01(progress / 0.32);
  const climb = clamp01((progress - 0.22) / 0.34);
  const fill = clamp01((progress - 0.5) / 0.5);
  const stemHeight = climb * 38;
  const upperHeight = fill * 33;
  const waterHeight = 22 - progress * 7;
  const phase = phaseFor(progress);
  const waiting = !controlled;

  return (
    <section ref={rootRef} className={`mpp ${className}`.trim()} data-motion={mode} aria-label={label}>
      <div className="mpp-card">
        <div
          className="mpp-visual"
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={waiting ? undefined : percent}
          aria-valuetext={waiting ? "Waiting" : `${percent}%`}
        >
          <svg className="mpp-svg" viewBox="0 0 100 128" aria-hidden="true" focusable="false">
            <defs>
              <clipPath id={`${clipId}-upper`}>
                <path d={upperPath} />
              </clipPath>
              <clipPath id={`${clipId}-lower`}>
                <path d={lowerPath} />
              </clipPath>
            </defs>

            <g className="mpp-heat" opacity={0.22 + warm * 0.72}>
              <path d="M31 122 C29 119 33 117 31 114" />
              <path d="M50 124 C48 120 52 118 50 114" />
              <path d="M69 122 C67 119 71 117 69 114" />
            </g>

            <g clipPath={`url(#${clipId}-lower)`}>
              <rect className="mpp-water" x="12" y={110 - waterHeight} width="76" height={waterHeight} />
              <circle className="mpp-bubble" cx="38" cy={106 - warm * 6} r="1.6" opacity={warm * 0.65} />
              <circle className="mpp-bubble" cx="57" cy={104 - warm * 8} r="1.25" opacity={warm * 0.5} />
              <circle className="mpp-bubble" cx="66" cy={107 - warm * 5} r="1" opacity={warm * 0.55} />
            </g>

            <rect className="mpp-stemTube" x="47" y="31" width="6" height="42" rx="2" />
            {stemHeight > 0.2 && (
              <rect className="mpp-coffee" x="48.2" y={69 - stemHeight} width="3.6" height={stemHeight} rx="1.4" />
            )}

            <g clipPath={`url(#${clipId}-upper)`}>
              {upperHeight > 0.2 && (
                <rect className="mpp-coffee" x="18" y={65 - upperHeight} width="64" height={upperHeight} />
              )}
              {fill > 0.72 && (
                <ellipse className="mpp-foam" cx="50" cy={65 - upperHeight + 1.5} rx="18" ry="2.2" opacity={(fill - 0.72) * 2.4} />
              )}
            </g>

            <path className="mpp-potBody" d={upperPath} />
            <path className="mpp-potBody" d={lowerPath} />
            <path className="mpp-potBand" d="M20 66 L80 66 L77 73 L23 73 Z" />
            <path className="mpp-potBody" d="M31 15 L69 15 L75 24 L25 24 Z" />
            <path className="mpp-potKnob" d="M45 15 L45 10 C45 7 55 7 55 10 L55 15 Z" />
            <path className="mpp-handle" d="M73 30 C94 32 94 59 76 66" />
            <path className="mpp-spout" d="M27 24 L18 30 L25 31" />
            <path className="mpp-base" d="M20 112 L80 112 L76 120 L24 120 Z" />

            <g className="mpp-quarterMarks">
              <path d="M75 56 L79 56" />
              <path d="M76 46 L80 46" />
              <path d="M77 36 L81 36" />
            </g>

            <g className="mpp-steam" opacity={fill * 0.9}>
              <path d="M43 11 C39 7 45 4 42 1" />
              <path d="M57 11 C53 7 59 4 56 1" />
            </g>
          </svg>
        </div>

        <div className="mpp-copy">
          <p className="mpp-kicker">{title}</p>
          <strong className="mpp-state">{waiting ? "Waiting" : `${percent}%`}</strong>
          <p className="mpp-phase">{phase}</p>
          <p className="mpp-detail">{detail}</p>
        </div>
      </div>
    </section>
  );
}
