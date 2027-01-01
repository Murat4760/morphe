"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import "./stitched-linen-heading.css";

type Point = readonly [number, number];
type Stroke = readonly Point[];
type Glyph = readonly Stroke[];

type Segment = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  length: number;
  start: number;
};

export type StitchedLinenHeadingProps = {
  text: string;
  speed?: number;
  className?: string;
  label?: string;
};

const TOP = 2;
const BOTTOM = 30;
const ADVANCE = 26;
const SPACE = 14;
const LINE_HEIGHT = 39;
const PAD_X = 8;
const PAD_Y = 7;
const STITCH = 3.1;
const GAP = 2.2;
const STITCH_STEP = STITCH + GAP;

const oval: Stroke = [
  [12, TOP],
  [17, 4],
  [21, 10],
  [21, 22],
  [17, 28],
  [12, BOTTOM],
  [7, 28],
  [3, 22],
  [3, 10],
  [7, 4],
  [12, TOP],
];

const glyphs: Record<string, Glyph> = {
  A: [[[3, BOTTOM], [12, TOP], [21, BOTTOM]], [[7, 20], [17, 20]]],
  B: [[[4, BOTTOM], [4, TOP]], [[4, TOP], [14, TOP], [19, 6], [18, 12], [14, 15], [4, 15]], [[4, 15], [15, 15], [20, 20], [18, 27], [14, BOTTOM], [4, BOTTOM]]],
  C: [[[20, 6], [15, TOP], [8, 4], [4, 10], [3, 17], [5, 24], [9, 29], [15, BOTTOM], [20, 26]]],
  D: [[[4, BOTTOM], [4, TOP]], [[4, TOP], [14, TOP], [20, 8], [21, 16], [20, 24], [14, BOTTOM], [4, BOTTOM]]],
  E: [[[20, TOP], [4, TOP], [4, BOTTOM], [20, BOTTOM]], [[4, 16], [16, 16]]],
  F: [[[4, BOTTOM], [4, TOP], [20, TOP]], [[4, 16], [16, 16]]],
  G: [[[20, 6], [15, TOP], [8, 4], [4, 10], [3, 17], [5, 24], [9, 29], [15, BOTTOM], [20, 26], [20, 17], [13, 17]]],
  H: [[[4, TOP], [4, BOTTOM]], [[20, TOP], [20, BOTTOM]], [[4, 16], [20, 16]]],
  I: [[[8, TOP], [16, TOP]], [[12, TOP], [12, BOTTOM]], [[8, BOTTOM], [16, BOTTOM]]],
  J: [[[18, TOP], [18, 24], [15, 29], [10, BOTTOM], [5, 27], [4, 22]]],
  K: [[[4, TOP], [4, BOTTOM]], [[19, TOP], [5, 16]], [[9, 12], [20, BOTTOM]]],
  L: [[[4, TOP], [4, BOTTOM], [20, BOTTOM]]],
  M: [[[3, BOTTOM], [3, TOP], [12, 16], [21, TOP], [21, BOTTOM]]],
  N: [[[4, BOTTOM], [4, TOP], [20, BOTTOM], [20, TOP]]],
  O: [oval],
  P: [[[4, BOTTOM], [4, TOP], [15, TOP], [20, 6], [19, 12], [14, 16], [4, 16]]],
  Q: [oval, [[15, 24], [22, 32]]],
  R: [[[4, BOTTOM], [4, TOP], [15, TOP], [20, 6], [19, 12], [14, 16], [4, 16]], [[11, 16], [20, BOTTOM]]],
  S: [[[19, 5], [14, TOP], [7, 3], [4, 8], [7, 13], [17, 17], [20, 22], [16, 28], [9, BOTTOM], [4, 26]]],
  T: [[[3, TOP], [21, TOP]], [[12, TOP], [12, BOTTOM]]],
  U: [[[4, TOP], [4, 23], [7, 28], [12, BOTTOM], [17, 28], [20, 23], [20, TOP]]],
  V: [[[3, TOP], [12, BOTTOM], [21, TOP]]],
  W: [[[2, TOP], [7, BOTTOM], [12, 12], [17, BOTTOM], [22, TOP]]],
  X: [[[4, TOP], [20, BOTTOM]], [[20, TOP], [4, BOTTOM]]],
  Y: [[[3, TOP], [12, 14], [21, TOP]], [[12, 14], [12, BOTTOM]]],
  Z: [[[4, TOP], [20, TOP], [4, BOTTOM], [20, BOTTOM]]],
  "0": [oval],
  "1": [[[8, 7], [13, TOP], [13, BOTTOM]], [[7, BOTTOM], [19, BOTTOM]]],
  "2": [[[5, 7], [10, TOP], [16, TOP], [20, 7], [18, 13], [5, BOTTOM], [20, BOTTOM]]],
  "3": [[[5, 6], [10, TOP], [16, TOP], [20, 7], [16, 14], [11, 15], [16, 17], [20, 24], [15, BOTTOM], [8, 29], [4, 25]]],
  "4": [[[17, BOTTOM], [17, TOP], [4, 21], [21, 21]]],
  "5": [[[19, TOP], [6, TOP], [5, 14], [14, 13], [19, 17], [18, 25], [13, BOTTOM], [6, 28], [4, 24]]],
  "6": [[[18, 5], [12, TOP], [6, 6], [4, 15], [7, 26], [12, BOTTOM], [18, 27], [20, 21], [16, 16], [8, 17]]],
  "7": [[[4, TOP], [20, TOP], [10, BOTTOM]]],
  "8": [[[8, TOP], [16, TOP], [20, 7], [16, 14], [8, 14], [4, 7], [8, TOP]], [[8, 14], [16, 14], [20, 22], [16, BOTTOM], [8, BOTTOM], [4, 22], [8, 14]]],
  "9": [[[6, 27], [12, BOTTOM], [18, 26], [20, 17], [17, 6], [12, TOP], [6, 5], [4, 11], [8, 16], [16, 15]]],
  "&": [[[18, BOTTOM], [7, 10], [6, 5], [10, TOP], [15, 5], [17, 10], [12, 16], [6, 22], [8, 28], [14, BOTTOM], [20, 25]], [[13, 15], [21, 24]]],
  "-": [[[7, 16], [17, 16]]],
  ".": [[[11, 28], [13, 28]]],
  ",": [[[13, 26], [10, 32]]],
  ":": [[[11, 11], [13, 11]], [[11, 25], [13, 25]]],
  "'": [[[11, 3], [13, 8]]],
  "?": [[[6, 7], [10, TOP], [16, TOP], [20, 7], [17, 13], [12, 17], [12, 21]], [[11, 28], [13, 28]]],
};

function usePreviewMotion(rootRef: RefObject<HTMLElement | null>) {
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return still;
}

function linesFor(text: string) {
  return text.toUpperCase().split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function widthOf(line: string) {
  let width = PAD_X * 2;
  for (const char of line) width += char === " " ? SPACE : ADVANCE;
  return Math.max(width - 4, 32);
}

function pointOn(segment: Segment, distance: number) {
  const ratio = segment.length === 0 ? 0 : Math.min(1, Math.max(0, distance / segment.length));
  return {
    x: segment.x1 + (segment.x2 - segment.x1) * ratio,
    y: segment.y1 + (segment.y2 - segment.y1) * ratio,
    angle: Math.atan2(segment.y2 - segment.y1, segment.x2 - segment.x1) * 180 / Math.PI,
  };
}

export default function StitchedLinenHeading({
  text,
  speed = 150,
  className = "",
  label,
}: StitchedLinenHeadingProps) {
  const rootRef = useRef<HTMLHeadingElement>(null);
  const still = usePreviewMotion(rootRef);
  const [progress, setProgress] = useState(0);

  const model = useMemo(() => {
    const lines = linesFor(text);
    const width = Math.max(...lines.map(widthOf), 40);
    const segments: Segment[] = [];
    let cursorUnit = 0;

    lines.forEach((line, lineIndex) => {
      let x = PAD_X;
      const y = PAD_Y + lineIndex * LINE_HEIGHT;
      for (const char of line) {
        if (char === " ") {
          x += SPACE;
          continue;
        }
        const glyph = glyphs[char] ?? glyphs["?"];
        for (const stroke of glyph) {
          for (let index = 0; index < stroke.length - 1; index += 1) {
            const [x1, y1] = stroke[index];
            const [x2, y2] = stroke[index + 1];
            const length = Math.hypot(x2 - x1, y2 - y1);
            if (length < 0.5) continue;
            segments.push({
              x1: x + x1,
              y1: y + y1,
              x2: x + x2,
              y2: y + y2,
              length,
              start: cursorUnit,
            });
            cursorUnit += length;
          }
        }
        x += ADVANCE;
      }
    });

    return {
      lines,
      segments,
      total: cursorUnit,
      width,
      height: PAD_Y * 2 + Math.max(1, lines.length) * LINE_HEIGHT - 7,
    };
  }, [text]);

  useEffect(() => {
    if (still === null) return undefined;
    if (still) {
      setProgress(model.total);
      return undefined;
    }
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const next = Math.min(model.total, ((now - start) / 1000) * Math.max(40, speed));
      setProgress(next);
      if (next < model.total) raf = window.requestAnimationFrame(tick);
    };
    setProgress(0);
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [model.total, speed, still]);

  const active = still === true || progress >= model.total
    ? null
    : model.segments.find((segment) => progress >= segment.start && progress < segment.start + segment.length) ?? null;
  const needle = active ? pointOn(active, progress - active.start) : null;
  const ariaLabel = label ?? model.lines.join(" ");

  return (
    <h2 ref={rootRef} className={`slh ${className}`.trim()}>
      <span className="slh-reader">{ariaLabel}</span>
      <svg className="slh-svg" viewBox={`0 0 ${model.width} ${model.height}`} aria-hidden="true" focusable="false">
        {model.segments.map((segment, index) => {
          const end = segment.start + segment.length;
          const raw = Math.min(segment.length, Math.max(0, progress - segment.start));
          const completedStitches = raw < STITCH ? 0 : Math.floor((raw - STITCH) / STITCH_STEP) + 1;
          const sewnLength = Math.min(segment.length, completedStitches === 0 ? 0 : (completedStitches - 1) * STITCH_STEP + STITCH);
          const sewn = pointOn(segment, progress >= end ? segment.length : sewnLength);
          const guideHidden = progress >= end;
          return (
            <g key={index}>
              {!guideHidden && (
                <line
                  className="slh-guide"
                  x1={segment.x1}
                  y1={segment.y1}
                  x2={segment.x2}
                  y2={segment.y2}
                />
              )}
              {raw > 0 && sewnLength > 0 && (
                <>
                  <line className="slh-shadow" x1={segment.x1 + 0.45} y1={segment.y1 + 0.55} x2={sewn.x + 0.45} y2={sewn.y + 0.55} />
                  <line className="slh-thread" x1={segment.x1} y1={segment.y1} x2={sewn.x} y2={sewn.y} />
                </>
              )}
            </g>
          );
        })}
        {needle && (
          <g className="slh-needle" transform={`translate(${needle.x} ${needle.y}) rotate(${needle.angle})`}>
            <path d="M-5.8 0H5.6" />
            <path d="M5.6 0l-1.8 -1.1M5.6 0l-1.8 1.1" />
            <ellipse cx="-3.8" cy="0" rx="1.2" ry="0.65" />
          </g>
        )}
      </svg>
    </h2>
  );
}
