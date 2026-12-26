"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import "./room-through-day.css";

type RoomThroughDayProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (hour: number) => void;
  title?: string;
  className?: string;
};

type MotionMode = "unknown" | "full" | "still";

const firstHour = 9;
const lastHour = 23;

const phases = [
  { key: "morning", line: "Coffee and first light" },
  { key: "lunch", line: "Lunch in a bright room" },
  { key: "evening", line: "Candles and low light" },
] as const;

function clampHour(hour: number) {
  return Math.min(lastHour, Math.max(firstHour, Math.round(hour)));
}

function timeText(hour: number) {
  return `${String(clampHour(hour)).padStart(2, "0")}:00`;
}

function blendedWeights(hour: number): [number, number, number] {
  const h = clampHour(hour);
  if (h <= 14) {
    const t = (h - 9) / 5;
    return [1 - t, t, 0];
  }
  if (h <= 19) {
    const t = (h - 14) / 5;
    return [0, 1 - t, t];
  }
  return [0, 0, 1];
}

function steppedWeights(hour: number): [number, number, number] {
  if (hour < 12) return [1, 0, 0];
  if (hour < 17) return [0, 1, 0];
  return [0, 0, 1];
}

function dominantPhase(weights: number[]) {
  return weights[0] >= weights[1] && weights[0] >= weights[2] ? 0 : weights[1] >= weights[2] ? 1 : 2;
}

export default function RoomThroughDay({
  src,
  alt,
  width,
  height,
  value,
  defaultValue = 9,
  onValueChange,
  title = "Room through the day",
  className = "",
}: RoomThroughDayProps) {
  const id = useId();
  const rootRef = useRef<HTMLElement>(null);
  const [internalHour, setInternalHour] = useState(() => clampHour(defaultValue));
  const [motionMode, setMotionMode] = useState<MotionMode>("unknown");
  const hour = clampHour(value ?? internalHour);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const inPreview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      setMotionMode(!query.matches || inPreview ? "full" : "still");
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const weights = motionMode === "still" ? steppedWeights(hour) : blendedWeights(hour);
  const phase = phases[dominantPhase(weights)];

  const changeHour = (next: number) => {
    const rounded = clampHour(next);
    if (value === undefined) setInternalHour(rounded);
    onValueChange?.(rounded);
  };

  return (
    <section ref={rootRef} className={`rtd-root ${className}`.trim()} aria-label={title} data-motion={motionMode === "still" ? "still" : "full"}>
      <figure className="rtd-scene">
        <div className="rtd-frame">
          {phases.map((entry, index) => (
            <img
              key={entry.key}
              className={`rtd-layer rtd-layer-${entry.key}`}
              src={src}
              alt={index === 0 ? alt : ""}
              width={width}
              height={height}
              style={{ opacity: weights[index] } as CSSProperties}
              aria-hidden={index === 0 ? undefined : true}
            />
          ))}
          <span className="rtd-wash rtd-wash-light" style={{ opacity: weights[0] * 0.24 + weights[1] * 0.12 }} aria-hidden="true" />
          <span className="rtd-wash rtd-wash-dark" style={{ opacity: weights[2] * 0.18 }} aria-hidden="true" />
        </div>
        <figcaption className="rtd-caption">
          <strong key={phase.key}>{phase.line}</strong>
        </figcaption>
      </figure>

      <div className="rtd-control">
        <div className="rtd-control-top">
          <label htmlFor={`${id}-time`}>Time of day</label>
          <output htmlFor={`${id}-time`}>{timeText(hour)}</output>
        </div>
        <input
          id={`${id}-time`}
          type="range"
          min={firstHour}
          max={lastHour}
          step={1}
          value={hour}
          aria-valuetext={timeText(hour)}
          onChange={(event) => changeHour(Number(event.target.value))}
        />
      </div>
    </section>
  );
}
