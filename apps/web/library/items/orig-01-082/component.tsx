"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

import "./walk-time-rings.css";

export type WalkLandmark = {
  id: string;
  label: string;
  minutes: number;
  bearing: number;
  way: string;
};

export type WalkTimeRingsProps = {
  landmarks?: WalkLandmark[];
  selectedId?: string;
  defaultSelectedId?: string;
  onSelect?: (id: string) => void;
  title?: string;
  className?: string;
};

const fallbackLandmarks: WalkLandmark[] = [
  { id: "corner-shop", label: "Corner shop", minutes: 4, bearing: 38, way: "northeast" },
  { id: "bus-stop", label: "Bus stop", minutes: 9, bearing: 88, way: "east" },
  { id: "park-gate", label: "Park gate", minutes: 14, bearing: 224, way: "southwest" },
];

const centerX = 135;
const centerY = 50;
const minuteRadius = 2.9;

function cleanMinutes(value: number) {
  if (!Number.isFinite(value)) return 1;
  return Math.min(15, Math.max(1, value));
}

function pointFor(landmark: WalkLandmark) {
  const angle = (landmark.bearing * Math.PI) / 180;
  const distance = cleanMinutes(landmark.minutes) * minuteRadius;
  return {
    x: centerX + Math.sin(angle) * distance,
    y: centerY - Math.cos(angle) * distance,
  };
}

function sentenceFor(landmark: WalkLandmark) {
  return `${landmark.minutes} min ${landmark.way} · ${landmark.label}`;
}

export default function WalkTimeRings({
  landmarks = fallbackLandmarks,
  selectedId,
  defaultSelectedId,
  onSelect,
  title = "Walk-time rings",
  className = "",
}: WalkTimeRingsProps) {
  const baseId = useId().replace(/:/g, "");
  const statusId = `${baseId}-status`;
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const firstId = landmarks[0]?.id ?? "";
  const [innerChoice, setInnerChoice] = useState(() => {
    if (defaultSelectedId && landmarks.some((landmark) => landmark.id === defaultSelectedId)) return defaultSelectedId;
    return firstId;
  });
  const controlled = selectedId !== undefined;
  const wantedId = controlled ? selectedId : innerChoice;
  const activeIndex = Math.max(0, landmarks.findIndex((landmark) => landmark.id === wantedId));
  const active = landmarks[activeIndex];

  if (!landmarks.length || !active) {
    return (
      <section className={`wtr ${className}`.trim()}>
        <p className="wtr-empty">No walking landmarks are available.</p>
      </section>
    );
  }

  const choose = (id: string) => {
    if (!controlled) setInnerChoice(id);
    onSelect?.(id);
  };

  const moveByKey = (event: KeyboardEvent<HTMLUListElement>) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (activeIndex + 1) % landmarks.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (activeIndex - 1 + landmarks.length) % landmarks.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = landmarks.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    choose(landmarks[nextIndex].id);
    buttonRefs.current[nextIndex]?.focus();
  };

  const activePoint = pointFor(active);

  return (
    <section className={`wtr ${className}`.trim()} aria-label="Walking times from the restaurant door">
      <div className="wtr-card">
        <div className="wtr-head">
          <h2>{title}</h2>
          <p id={statusId} role="status">
            {sentenceFor(active)}
          </p>
        </div>

        <div className="wtr-map">
          <svg viewBox="0 0 270 96" role="img" aria-label="Door surrounded by five, ten and fifteen minute walking rings">
            {[5, 10, 15].map((minutes) => (
              <g className="wtr-ring" key={minutes}>
                <circle cx={centerX} cy={centerY} r={minutes * minuteRadius} />
                <text x={centerX - minutes * minuteRadius - 2.2} y={centerY + 2.2}>
                  {minutes}
                </text>
              </g>
            ))}

            <text className="wtr-compass" x={centerX} y="7">
              N
            </text>

            <path
              className="wtr-route"
              d={`M ${centerX} ${centerY} L ${activePoint.x.toFixed(2)} ${activePoint.y.toFixed(2)}`}
              key={active.id}
              pathLength={100}
            />

            {landmarks.map((landmark) => {
              const point = pointFor(landmark);
              const selected = landmark.id === active.id;
              return (
                <g className="wtr-point" data-selected={selected} key={landmark.id}>
                  <circle cx={point.x} cy={point.y} r={selected ? 3.5 : 2.4} />
                  {selected && <circle className="wtr-point-halo" cx={point.x} cy={point.y} r="5.5" />}
                </g>
              );
            })}

            <g className="wtr-door">
              <circle cx={centerX} cy={centerY} r="5" />
              <rect x={centerX - 1.8} y={centerY - 2.2} width="3.6" height="4.4" rx="0.55" />
            </g>
          </svg>
        </div>

        <ul className="wtr-list" aria-label="Choose a landmark" role="radiogroup" onKeyDown={moveByKey}>
          {landmarks.map((landmark, index) => {
            const selected = landmark.id === active.id;
            return (
              <li key={landmark.id}>
                <button
                  aria-checked={selected}
                  aria-describedby={statusId}
                  className="wtr-choice"
                  data-selected={selected}
                  ref={(element) => {
                    buttonRefs.current[index] = element;
                  }}
                  role="radio"
                  tabIndex={selected ? 0 : -1}
                  type="button"
                  onClick={() => choose(landmark.id)}
                >
                  <span>{landmark.label}</span>
                  <b>{landmark.minutes} min</b>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
