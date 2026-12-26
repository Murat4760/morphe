"use client";

import { useMemo, type ReactNode } from "react";

import "./wood-table-top.css";

export type WoodTone = "oak" | "walnut" | "ash";

type WoodTableTopProps = {
  boardWidth?: number;
  tone?: WoodTone;
  wear?: number;
  seed?: number;
  className?: string;
  children?: ReactNode;
};

const tones: Record<WoodTone, { base: string; light: string; dark: string; seam: string }> = {
  oak: { base: "#a87543", light: "#c5935c", dark: "#3f2412", seam: "#59351a" },
  walnut: { base: "#5a3828", light: "#80563b", dark: "#1c100b", seam: "#311d13" },
  ash: { base: "#aa9c80", light: "#cfc3a8", dark: "#5d5141", seam: "#796d59" },
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const part = (hex: string, index: number) => (parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255).toFixed(3);
const randomish = (seed: number, index: number, salt: number) => {
  const value = Math.sin(seed * 12.9898 + index * 78.233 + salt * 37.719) * 43758.5453;
  return value - Math.floor(value);
};

function woodTile(boardWidth: number, toneName: WoodTone, wear: number, seed: number) {
  const tone = tones[toneName] ?? tones.oak;
  const width = 320;
  const height = 260;
  const plank = clamp(boardWidth, 34, 96);
  const count = Math.ceil(width / plank) + 1;
  const damage = clamp(wear, 0, 1);
  const [dr, dg, db] = [part(tone.dark, 0), part(tone.dark, 1), part(tone.dark, 2)];
  const [lr, lg, lb] = [part(tone.light, 0), part(tone.light, 1), part(tone.light, 2)];
  const alpha = 0.52 + damage * 0.28;
  const boards: string[] = [];
  const knots: string[] = [];
  const scratches: string[] = [];

  for (let index = 0; index < count; index += 1) {
    const x = index * plank;
    const shade = randomish(seed, index, 1) * 0.14;
    boards.push(`<rect x="${x}" y="0" width="${plank - 1}" height="${height}" fill="${tone.base}"/>`);
    boards.push(`<rect x="${x}" y="0" width="${plank - 1}" height="${height}" fill="${index % 2 ? tone.light : tone.dark}" opacity="${index % 2 ? 0.1 + shade : 0.05 + shade}"/>`);
    boards.push(`<g filter="url(#woodgrain)"><rect x="${x}" y="0" width="${plank - 1}" height="${height}" fill="#ffffff"/></g>`);
    boards.push(`<rect x="${x + plank - 1}" y="0" width="1.4" height="${height}" fill="${tone.seam}" opacity="0.86"/>`);

    const knotCount = randomish(seed, index, 2) > 0.34 ? 1 : 0;
    for (let knot = 0; knot < knotCount; knot += 1) {
      const cx = x + plank * (0.28 + randomish(seed, index, 3 + knot) * 0.44);
      const cy = 28 + randomish(seed, index, 8 + knot) * (height - 56);
      const rx = 3.5 + randomish(seed, index, 13 + knot) * 4.5;
      knots.push(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${(rx * 1.9).toFixed(1)}" fill="none" stroke="${tone.dark}" stroke-width="1.2" opacity="${0.22 + damage * 0.18}" transform="rotate(${(-5 + randomish(seed, index, 17) * 10).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`);
    }
  }

  const scratchCount = Math.round(2 + damage * 5);
  for (let index = 0; index < scratchCount; index += 1) {
    const x = randomish(seed, index, 30) * width;
    const y = randomish(seed, index, 31) * height;
    const length = 14 + randomish(seed, index, 32) * 44;
    scratches.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${length.toFixed(1)} ${(-3 + randomish(seed, index, 33) * 6).toFixed(1)}" stroke="${tone.light}" stroke-width="0.8" opacity="${(0.1 + damage * 0.16).toFixed(2)}" stroke-linecap="round"/>`);
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><filter id="woodgrain" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency="0.42 0.022" numOctaves="4" seed="${seed}" result="fine"/><feColorMatrix in="fine" type="matrix" values="0 0 0 0 ${dr} 0 0 0 0 ${dg} 0 0 0 0 ${db} ${alpha} 0.24 0 0 -0.48" result="darkgrain"/><feComposite in="darkgrain" in2="SourceAlpha" operator="in" result="darkclipped"/><feTurbulence type="fractalNoise" baseFrequency="0.12 0.012" numOctaves="2" seed="${seed + 11}" result="wide"/><feColorMatrix in="wide" type="matrix" values="0 0 0 0 ${lr} 0 0 0 0 ${lg} 0 0 0 0 ${lb} 0.3 0.42 0 0 -0.36" result="lightgrain"/><feComposite in="lightgrain" in2="SourceAlpha" operator="in" result="lightclipped"/><feMerge><feMergeNode in="darkclipped"/><feMergeNode in="lightclipped"/></feMerge></filter></defs>${boards.join("")}${knots.join("")}${scratches.join("")}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export default function WoodTableTop({
  boardWidth = 58,
  tone = "oak",
  wear = 0.35,
  seed = 8,
  className = "",
  children,
}: WoodTableTopProps) {
  const tile = useMemo(() => woodTile(boardWidth, tone, wear, seed), [boardWidth, tone, wear, seed]);
  const palette = tones[tone] ?? tones.oak;

  return (
    <div className={`wtt ${className}`.trim()} style={{ backgroundColor: palette.base }}>
      <div className="wtt-texture" aria-hidden="true" style={{ backgroundImage: `url("${tile}")` }} />
      {children && <div className="wtt-content">{children}</div>}
    </div>
  );
}
