"use client";

import { useEffect, useId, useRef, useState } from "react";

import "./woven-border-band.css";

export type WovenBorderBandProps = {
  rows: string[];
  palette?: string[];
  stitchWidth?: number;
  stitchHeight?: number;
  className?: string;
};

export default function WovenBorderBand({
  rows,
  palette = ["#14181a", "#eef0ec", "#5c666b"],
  stitchWidth = 8,
  stitchHeight = 5,
  className = "",
}: WovenBorderBandProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const motifId = `wbb-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const columns = Math.max(0, ...rows.map((row) => row.length));
  const motifWidth = columns * stitchWidth;
  const motifHeight = rows.length * stitchHeight;
  const repeatCount = Math.max(1, Math.ceil((width || motifWidth * 3) / Math.max(1, motifWidth)));

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const measure = () => setWidth(root.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  if (!rows.length || !columns) return null;

  const cells = rows.flatMap((row, y) =>
    Array.from({ length: columns }, (_, x) => {
      const mark = row[x] || ".";
      const colorIndex = mark.charCodeAt(0) - 65;
      const color = mark === "." ? null : palette[colorIndex];
      if (!color) return null;
      return (
        <rect
          key={`${x}-${y}`}
          x={x * stitchWidth + 0.28}
          y={y * stitchHeight + 0.24}
          width={Math.max(0.5, stitchWidth - 0.56)}
          height={Math.max(0.5, stitchHeight - 0.48)}
          rx={0.45}
          fill={color}
        />
      );
    }),
  );

  return (
    <div ref={rootRef} className={`wbb ${className}`.trim()} aria-hidden="true">
      <svg
        className="wbb-svg"
        viewBox={`0 0 ${motifWidth * repeatCount} ${motifHeight}`}
        width="100%"
        focusable="false"
        role="presentation"
      >
        <defs>
          <g id={motifId}>{cells}</g>
        </defs>
        {Array.from({ length: repeatCount }, (_, index) => (
          <use key={index} href={`#${motifId}`} x={index * motifWidth} />
        ))}
      </svg>
    </div>
  );
}
