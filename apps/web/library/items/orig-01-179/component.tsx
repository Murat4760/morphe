"use client";

import type { CSSProperties } from "react";
import "./star-tile-floor.css";

export type StarTileFloorProps = {
  className?: string;
};

const width = 800;
const height = 600;
const tile = 200;

function point(cx: number, cy: number, radius: number, angle: number) {
  const radians = (angle * Math.PI) / 180;
  return `${(cx + Math.cos(radians) * radius).toFixed(2)} ${(cy + Math.sin(radians) * radius).toFixed(2)}`;
}

function starPath(cx: number, cy: number, outer: number, inner: number) {
  const parts: string[] = [];
  for (let index = 0; index < 16; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = -90 + index * 22.5;
    parts.push(`${index === 0 ? "M" : "L"}${point(cx, cy, radius, angle)}`);
  }
  return `${parts.join("")}Z`;
}

function crossPath(cx: number, cy: number, size: number, arm: number) {
  const half = size / 2;
  return [
    `M${cx - arm} ${cy - half}`,
    `H${cx + arm}`,
    `V${cy - arm}`,
    `H${cx + half}`,
    `V${cy + arm}`,
    `H${cx + arm}`,
    `V${cy + half}`,
    `H${cx - arm}`,
    `V${cy + arm}`,
    `H${cx - half}`,
    `V${cy - arm}`,
    `H${cx - arm}`,
    "Z",
  ].join("");
}

function connectorPath(cx: number, cy: number) {
  const inner = 52;
  const outer = 82;
  const lines: string[] = [];
  for (const angle of [0, 45, 90, 135, 180, 225, 270, 315]) {
    lines.push(`M${point(cx, cy, inner, angle)}L${point(cx, cy, outer, angle)}`);
  }
  return lines.join("");
}

const tiles = Array.from({ length: 12 }, (_, index) => {
  const column = index % 4;
  const row = Math.floor(index / 4);
  const cx = column * tile + tile / 2;
  const cy = row * tile + tile / 2;
  const distance = Math.hypot(cx - width / 2, cy - height / 2);
  return { column, row, cx, cy, distance };
});

const distances = tiles.map((entry) => entry.distance);
const nearest = Math.min(...distances);
const farthest = Math.max(...distances);

export default function StarTileFloor({ className = "" }: StarTileFloorProps) {
  return (
    <svg
      className={`stf ${className}`.trim()}
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="stf-ground" width="800" height="600" />
      {tiles.map((entry) => {
        const ratio = farthest === nearest ? 0 : (entry.distance - nearest) / (farthest - nearest);
        const delay = Math.round(ratio * 430);
        const style = { "--stf-delay": `${delay}ms` } as CSSProperties;
        const star = starPath(entry.cx, entry.cy, 64, 31);
        const connectors = connectorPath(entry.cx, entry.cy);
        const crosses = [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([x, y]) => crossPath(entry.cx + x * 58, entry.cy + y * 58, 35, 10));
        return (
          <g className="stf-tile" key={`${entry.column}-${entry.row}`} style={style}>
            <path className="stf-line stf-connector" d={connectors} pathLength={1} />
            <path className="stf-line stf-star-line" d={star} pathLength={1} />
            {crosses.map((cross, index) => (
              <path className="stf-line stf-cross-line" d={cross} pathLength={1} key={`cross-line-${index}`} />
            ))}
            <path className="stf-tint stf-star-tint" d={star} />
            {crosses.map((cross, index) => (
              <path className="stf-tint stf-cross-tint" d={cross} key={`cross-tint-${index}`} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}
