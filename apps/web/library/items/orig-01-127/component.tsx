import { useId, useMemo, type ReactNode } from "react";

import "./terrazzo-floor.css";

export type TerrazzoQuietZone = {
  x: number;
  y: number;
  radius: number;
  strength: number;
};

type TerrazzoFloorProps = {
  seed?: string;
  tileSize?: number;
  chipCount?: number;
  palette?: string[];
  quietZone?: Partial<TerrazzoQuietZone> | false;
  className?: string;
  children?: ReactNode;
};

type Chip = {
  points: string;
  color: string;
  opacity: number;
  copies: Array<[number, number]>;
};

const DEFAULT_PALETTE = [
  "var(--color-white, #ffffff)",
  "var(--color-rail, #c9cec8)",
  "var(--color-steel, #5c666b)",
  "var(--color-ink, #14181a)",
];

const DEFAULT_QUIET: TerrazzoQuietZone = {
  x: 0.5,
  y: 0.38,
  radius: 0.42,
  strength: 0.86,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function seedNumber(seed: string) {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: string) {
  let state = seedNumber(seed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function buildChips(seed: string, tileSize: number, chipCount: number, palette: string[]): Chip[] {
  const random = seededRandom(seed);
  const chips: Chip[] = [];

  for (let index = 0; index < chipCount; index += 1) {
    const cx = random() * tileSize;
    const cy = random() * tileSize;
    const baseRadius = 1.7 + Math.pow(random(), 2.2) * tileSize * 0.043;
    const sides = 4 + Math.floor(random() * 4);
    const rotation = random() * Math.PI * 2;
    const stretchX = 0.72 + random() * 0.62;
    const stretchY = 0.72 + random() * 0.62;
    const vertices: string[] = [];
    let copyRadius = 0;

    for (let point = 0; point < sides; point += 1) {
      const angle = rotation + (point / sides) * Math.PI * 2 + (random() - 0.5) * 0.34;
      const radius = baseRadius * (0.68 + random() * 0.55);
      const x = Math.cos(angle) * radius * stretchX;
      const y = Math.sin(angle) * radius * stretchY;
      copyRadius = Math.max(copyRadius, Math.hypot(x, y));
      vertices.push(`${(cx + x).toFixed(2)},${(cy + y).toFixed(2)}`);
    }

    const xOffsets = [0];
    const yOffsets = [0];
    if (cx - copyRadius < 0) xOffsets.push(1);
    if (cx + copyRadius > tileSize) xOffsets.push(-1);
    if (cy - copyRadius < 0) yOffsets.push(1);
    if (cy + copyRadius > tileSize) yOffsets.push(-1);

    const copies: Array<[number, number]> = [];
    for (const xOffset of xOffsets) {
      for (const yOffset of yOffsets) copies.push([xOffset, yOffset]);
    }

    const pick = random();
    const colorIndex = pick < 0.42 ? 0 : pick < 0.75 ? 1 : pick < 0.93 ? 2 : 3;
    const baseOpacity = [0.86, 0.7, 0.3, 0.16][colorIndex] ?? 0.5;
    chips.push({
      points: vertices.join(" "),
      color: palette[colorIndex % palette.length] ?? DEFAULT_PALETTE[0],
      opacity: clamp(baseOpacity + (random() - 0.5) * 0.12, 0.12, 0.92),
      copies,
    });
  }

  return chips;
}

export default function TerrazzoFloor({
  seed = "terrazzo-floor",
  tileSize = 180,
  chipCount = 54,
  palette = DEFAULT_PALETTE,
  quietZone,
  className = "",
  children,
}: TerrazzoFloorProps) {
  const rawId = useId().replace(/:/g, "");
  const patternId = `${rawId}-terrazzo-pattern`;
  const clipId = `${rawId}-terrazzo-clip`;
  const maskId = `${rawId}-terrazzo-mask`;
  const fadeId = `${rawId}-terrazzo-fade`;
  const tile = clamp(tileSize, 64, 360);
  const count = clamp(Math.round(chipCount), 8, 140);
  const quiet = quietZone === false ? null : { ...DEFAULT_QUIET, ...quietZone };
  const chips = useMemo(() => buildChips(seed, tile, count, palette), [seed, tile, count, palette]);

  return (
    <div className={`terrazzo-floor ${className}`.trim()}>
      <svg className="terrazzo-floor__svg" aria-hidden="true" focusable="false">
        <defs>
          <pattern id={patternId} width={tile} height={tile} patternUnits="userSpaceOnUse">
            <clipPath id={clipId}>
              <rect width={tile} height={tile} />
            </clipPath>
            <g clipPath={`url(#${clipId})`}>
              {chips.map((chip, chipIndex) =>
                chip.copies.map(([xOffset, yOffset]) => (
                  <polygon
                    key={`${chipIndex}-${xOffset}-${yOffset}`}
                    points={chip.points}
                    fill={chip.color}
                    fillOpacity={chip.opacity}
                    stroke="var(--color-ink, #14181a)"
                    strokeOpacity="0.035"
                    transform={`translate(${xOffset * tile} ${yOffset * tile})`}
                  />
                )),
              )}
            </g>
          </pattern>
          {quiet && (
            <>
              <radialGradient
                id={fadeId}
                gradientUnits="objectBoundingBox"
                cx={clamp(quiet.x, 0, 1)}
                cy={clamp(quiet.y, 0, 1)}
                r={clamp(quiet.radius, 0.05, 1)}
              >
                <stop offset="0%" stopColor="#000000" stopOpacity={clamp(quiet.strength, 0, 1)} />
                <stop offset="58%" stopColor="#000000" stopOpacity={clamp(quiet.strength, 0, 1) * 0.42} />
                <stop offset="100%" stopColor="#000000" stopOpacity="0" />
              </radialGradient>
              <mask
                id={maskId}
                maskUnits="objectBoundingBox"
                maskContentUnits="objectBoundingBox"
                x="0"
                y="0"
                width="1"
                height="1"
              >
                <rect width="1" height="1" fill="#ffffff" />
                <rect width="1" height="1" fill={`url(#${fadeId})`} />
              </mask>
            </>
          )}
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} mask={quiet ? `url(#${maskId})` : undefined} />
      </svg>
      {children && <div className="terrazzo-floor__content">{children}</div>}
    </div>
  );
}
