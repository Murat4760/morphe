import type { CSSProperties } from "react";

import "./terrace-string-lights.css";

type TerraceStringLightsProps = {
  strings?: number;
  sag?: number;
  bulbsPerString?: number;
  className?: string;
};

type StrandLayout = {
  start: number;
  end: number;
  leftY: number;
  rightY: number;
  depthFactor: number;
};

type BulbPoint = {
  x: number;
  y: number;
  delay: string;
};

const layouts: StrandLayout[] = [
  { start: -5, end: 105, leftY: 7, rightY: 8.5, depthFactor: 1 },
  { start: 3, end: 97, leftY: 14.5, rightY: 11, depthFactor: 0.76 },
  { start: 8, end: 107, leftY: 5, rightY: 10.5, depthFactor: 1.08 },
  { start: -8, end: 92, leftY: 12, rightY: 6, depthFactor: 0.86 },
  { start: 12, end: 102, leftY: 9, rightY: 4.5, depthFactor: 0.68 },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function catenaryScale(normalizedSag: number) {
  let low = 0.05;
  let high = 8;
  for (let step = 0; step < 48; step += 1) {
    const middle = (low + high) / 2;
    const sag = middle * (Math.cosh(0.5 / middle) - 1);
    if (sag > normalizedSag) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

function catenaryY(x: number, scale: number, normalizedSag: number) {
  const centre = scale * (Math.cosh(0.5 / scale) - 1);
  const raw = scale * (Math.cosh(0.5 / scale) - Math.cosh((x - 0.5) / scale));
  return normalizedSag * (raw / centre);
}

function rounded(value: number) {
  return Number(value.toFixed(2));
}

function pointOnStrand(layout: StrandLayout, xLocal: number, depth: number, scale: number) {
  const width = layout.end - layout.start;
  const x = layout.start + width * xLocal;
  const endpointY = layout.leftY + (layout.rightY - layout.leftY) * xLocal;
  const y = endpointY + catenaryY(xLocal, scale, depth / width) * width;
  return { x, y };
}

function buildStrand(layout: StrandLayout, index: number, sag: number, bulbCount: number) {
  const width = layout.end - layout.start;
  const depth = clamp(sag * layout.depthFactor, 0.035, 0.22) * width;
  const scale = catenaryScale(depth / width);
  const pathPoints = Array.from({ length: 49 }, (_, pointIndex) => {
    const xLocal = pointIndex / 48;
    return pointOnStrand(layout, xLocal, depth, scale);
  });
  const path = pathPoints
    .map((point, pointIndex) => `${pointIndex === 0 ? "M" : "L"}${rounded(point.x)} ${rounded(point.y)}`)
    .join(" ");
  const bulbs: BulbPoint[] = Array.from({ length: bulbCount }, (_, bulbIndex) => {
    const xLocal = (bulbIndex + 1) / (bulbCount + 1);
    const point = pointOnStrand(layout, xLocal, depth, scale);
    const travel = clamp((point.x + 8) / 116, 0, 1);
    const stagger = 0.12 + travel * 2.05 + index * 0.055 + (bulbIndex % 2) * 0.025;
    return {
      x: point.x,
      y: point.y,
      delay: `${stagger.toFixed(2)}s`,
    };
  });
  return { path, bulbs };
}

export default function TerraceStringLights({
  strings = 3,
  sag = 0.12,
  bulbsPerString = 11,
  className = "",
}: TerraceStringLightsProps) {
  const count = clamp(Math.round(strings), 1, layouts.length);
  const bulbCount = clamp(Math.round(bulbsPerString), 5, 18);
  const strands = layouts.slice(0, count).map((layout, index) => buildStrand(layout, index, sag, bulbCount));

  return (
    <div className={`tsl ${className}`.trim()}>
      <svg
        className="tsl__svg"
        viewBox="0 0 100 75"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        {strands.map((strand, strandIndex) => (
          <g key={`strand-${strandIndex}`}>
            <path className="tsl__wire" d={strand.path} />
            {strand.bulbs.map((bulb, bulbIndex) => (
              <g key={`bulb-${strandIndex}-${bulbIndex}`} transform={`translate(${rounded(bulb.x)} ${rounded(bulb.y)})`}>
                <g className="tsl__bulb" style={{ "--tsl-delay": bulb.delay } as CSSProperties}>
                  <line className="tsl__stem" x1="0" y1="0" x2="0" y2="0.9" />
                  <rect className="tsl__cap" x="-0.28" y="0.72" width="0.56" height="0.58" rx="0.16" />
                  <circle className="tsl__halo" cx="0" cy="1.52" r="2.05" />
                  <circle className="tsl__aura" cx="0" cy="1.52" r="1.05" />
                  <circle className="tsl__core" cx="0" cy="1.52" r="0.48" />
                </g>
              </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
