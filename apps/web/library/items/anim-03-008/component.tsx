"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import "./square-grid.css";

const SQUARE_GRID_BLOCKS = ["█", "▓", "▒"] as const;

type SquareGridProps = React.ComponentProps<"span"> & {
  blocks?: readonly string[];
  size?: number;
  track?: string;
};

function useStandaloneReducedMotion() {
  const rootRef = useRef<HTMLSpanElement>(null);
  const [reducedStandalone, setReducedStandalone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedStandalone(media.matches && !root.closest("[data-preview-item]"));
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return { reducedStandalone, rootRef };
}

function SquareGrid({
  className,
  blocks = SQUARE_GRID_BLOCKS,
  size = 5,
  track = "░",
  style,
  ...props
}: SquareGridProps) {
  const { reducedStandalone, rootRef } = useStandaloneReducedMotion();
  const animated = !reducedStandalone;
  const cells = Math.max(2, Math.floor(size));
  const glyphs = SQUARE_GRID_BLOCKS.map(
    (_, index) => blocks[index] ?? SQUARE_GRID_BLOCKS[index],
  );
  const gridCells = Array.from({ length: cells * cells }, (_, index) => {
    const row = Math.floor(index / cells);
    const col = index % cells;

    return row === 0 || row === cells - 1 || col === 0 || col === cells - 1
      ? track
      : " ";
  });

  return (
    <span
      role="status"
      ref={rootRef}
      className={cn(
        "relative inline-flex h-[var(--loader-size)] w-[var(--loader-size)] overflow-hidden font-mono text-xl leading-none text-current select-none",
        !animated && "opacity-60",
        className,
      )}
      style={
        {
          "--loader-size": `${cells}ch`,
          "--loader-x": `${cells - 1}ch`,
          "--loader-y": `${cells - 1}ch`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid"
        style={{
          gridTemplateColumns: `repeat(${cells}, 1ch)`,
          gridTemplateRows: `repeat(${cells}, 1ch)`,
        }}
      >
        {gridCells.map((glyph, index) => (
          <span
            key={index}
            className="flex h-[1ch] w-[1ch] items-center justify-center"
          >
            {glyph}
          </span>
        ))}
      </span>
      {animated && glyphs.map((glyph, index) => (
        <span
          key={`${glyph}-${index}`}
          aria-hidden="true"
          className={cn(
            "loading-ui-square-grid-runner pointer-events-none absolute top-0 left-0 flex h-[1ch] w-[1ch] items-center justify-center",
            ["z-30", "z-20", "z-10"][index],
          )}
          style={{
            animationDelay: `calc(var(--delay, 0.06s) * ${index})`,
            backgroundColor: "var(--mask-color, var(--color-background, var(--background, transparent)))",
          }}
        >
          {glyph}
        </span>
      ))}
      <span className="sr-only">Loading</span>
    </span>
  );
}

export { SquareGrid };
