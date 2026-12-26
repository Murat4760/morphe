"use client";

import { useId, useMemo, type ReactNode } from "react";

import "./glazed-tile-wall.css";

export type GlazedTileWallProps = {
  seed?: string | number;
  tilesAcross?: number;
  shine?: boolean;
  className?: string;
  children?: ReactNode;
};

type TileSpec = {
  key: string;
  d: string;
  transform: string;
  toneOpacity: number;
  glazeOpacity: number;
  glazeD: string;
};

const viewWidth = 800;
const viewHeight = 600;
const blockSize = 5;

function numberForSeed(seed: string | number) {
  const text = String(seed);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619) >>> 0;
  }
  return hash || 1;
}

function randomForSeed(seed: string | number) {
  let state = numberForSeed(seed);
  return () => {
    state = (state + 1831565813) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function point(value: number) {
  return Number(value.toFixed(2));
}

function tilePath(x: number, y: number, size: number, random: () => number) {
  const wobble = size * 0.035;
  const jitter = () => (random() - 0.5) * wobble;
  const points = [
    [x + jitter(), y + jitter()],
    [x + size * 0.5 + jitter(), y + jitter()],
    [x + size + jitter(), y + jitter()],
    [x + size + jitter(), y + size * 0.5 + jitter()],
    [x + size + jitter(), y + size + jitter()],
    [x + size * 0.5 + jitter(), y + size + jitter()],
    [x + jitter(), y + size + jitter()],
    [x + jitter(), y + size * 0.5 + jitter()],
  ];
  return `${points.map(([px, py], index) => `${index ? "L" : "M"}${point(px)} ${point(py)}`).join("")}Z`;
}

function glazePath(x: number, y: number, size: number, random: () => number) {
  const startX = x + size * (0.18 + random() * 0.08);
  const startY = y + size * (0.26 + random() * 0.1);
  const endX = x + size * (0.68 + random() * 0.12);
  const endY = y + size * (0.16 + random() * 0.12);
  const lift = size * (0.06 + random() * 0.05);
  return `M${point(startX)} ${point(startY)}Q${point((startX + endX) / 2)} ${point(Math.min(startY, endY) - lift)} ${point(endX)} ${point(endY)}`;
}

function buildTiles(seed: string | number, tilesAcross: number) {
  const random = randomForSeed(seed);
  const unit = viewWidth / tilesAcross;
  const patternSize = unit * blockSize;
  const tiles: TileSpec[] = [];

  for (let row = 0; row < blockSize; row += 1) {
    for (let column = 0; column < blockSize; column += 1) {
      const cellX = column * unit;
      const cellY = row * unit;
      const grout = unit * (0.075 + random() * 0.035);
      const size = unit - grout * 2 - random() * unit * 0.025;
      const x = cellX + grout + (random() - 0.5) * unit * 0.025;
      const y = cellY + grout + (random() - 0.5) * unit * 0.025;
      const tilt = (random() - 0.5) * 2.7;
      const centerX = x + size / 2;
      const centerY = y + size / 2;
      tiles.push({
        key: `${row}-${column}`,
        d: tilePath(x, y, size, random),
        transform: `rotate(${point(tilt)} ${point(centerX)} ${point(centerY)})`,
        toneOpacity: 0.035 + random() * 0.12,
        glazeOpacity: 0.1 + random() * 0.16,
        glazeD: glazePath(x, y, size, random),
      });
    }
  }

  return { patternSize, tiles };
}

export default function GlazedTileWall({
  seed = "morphe-tiles",
  tilesAcross = 12,
  shine = true,
  className = "",
  children,
}: GlazedTileWallProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const count = Math.min(18, Math.max(6, Math.round(tilesAcross)));
  const { patternSize, tiles } = useMemo(() => buildTiles(seed, count), [seed, count]);
  const patternId = `gtw-pattern-${reactId}`;
  const sheenId = `gtw-sheen-${reactId}`;
  const beamId = `gtw-beam-${reactId}`;

  return (
    <div className={`gtw ${className}`.trim()}>
      <svg
        className="gtw-surface"
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <pattern id={patternId} width={patternSize} height={patternSize} patternUnits="userSpaceOnUse">
            <rect width={patternSize} height={patternSize} fill="var(--color-rail, #c9cec8)" opacity="0.42" />
            {tiles.map((tile) => (
              <g key={tile.key} transform={tile.transform}>
                <path d={tile.d} fill="var(--color-white, #ffffff)" />
                <path d={tile.d} fill="var(--color-steel, #5c666b)" opacity={tile.toneOpacity} />
                <path
                  d={tile.glazeD}
                  fill="none"
                  stroke="var(--color-white, #ffffff)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity={tile.glazeOpacity}
                />
              </g>
            ))}
          </pattern>
          <radialGradient id={sheenId} cx="18%" cy="8%" r="85%">
            <stop offset="0" stopColor="var(--color-white, #ffffff)" stopOpacity="0.36" />
            <stop offset="0.42" stopColor="var(--color-white, #ffffff)" stopOpacity="0.12" />
            <stop offset="1" stopColor="var(--color-white, #ffffff)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={beamId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--color-white, #ffffff)" stopOpacity="0" />
            <stop offset="0.46" stopColor="var(--color-white, #ffffff)" stopOpacity="0.34" />
            <stop offset="0.56" stopColor="var(--color-white, #ffffff)" stopOpacity="0.24" />
            <stop offset="1" stopColor="var(--color-white, #ffffff)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width={viewWidth} height={viewHeight} fill={`url(#${patternId})`} />
        <rect width={viewWidth} height={viewHeight} fill={`url(#${sheenId})`} opacity="0.55" />
        {shine && (
          <g className="gtw-pass" transform="rotate(-16 400 300)">
            <rect className="gtw-shine-band" x="-420" y="-260" width="170" height="1120" fill={`url(#${beamId})`} />
          </g>
        )}
      </svg>
      {children ? <div className="gtw-content">{children}</div> : null}
    </div>
  );
}
