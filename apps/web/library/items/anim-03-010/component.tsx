"use client";

import { useEffect, useRef, useState } from "react";
import type { ComponentProps, CSSProperties } from "react";

import { cn } from "@/lib/utils";

import "./conveyor-loop.css";

const CONVEYOR_LOOP_BLOCKS = ["█", "▓", "▒"] as const;

type ConveyorLoopProps = ComponentProps<"span"> & {
  blocks?: readonly string[];
  track?: string;
  trackLength?: number;
};

function ConveyorLoop({
  className,
  blocks = CONVEYOR_LOOP_BLOCKS,
  track = "░",
  trackLength = 10,
  style,
  ...props
}: ConveyorLoopProps) {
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

  const columns = Math.max(2, Math.floor(trackLength));
  const glyphs = CONVEYOR_LOOP_BLOCKS.map(
    (_, index) => blocks[index] ?? CONVEYOR_LOOP_BLOCKS[index],
  );
  const tailOffset = glyphs.length - 1;

  return (
    <span
      ref={rootRef}
      role="status"
      className={cn(
        "loading-ui-conveyor-loop relative inline-flex h-[1em] w-[var(--loader-width)] items-center overflow-hidden font-mono text-xl leading-none text-current select-none",
        className,
      )}
      style={
        {
          "--loader-width": `${columns}ch`,
          "--loader-start-x": `-${tailOffset}ch`,
          "--loader-end-x": `${columns + tailOffset}ch`,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 whitespace-nowrap"
      >
        {track.repeat(columns)}
      </span>
      {glyphs.map((glyph, index) => {
        const restX = -tailOffset + (columns + tailOffset * 2) * 0.4 + index * 0.35;
        return (
          <span
            key={`${glyph}-${index}`}
            aria-hidden="true"
            className={cn(
              "loading-ui-conveyor-block pointer-events-none absolute top-0 left-0 flex h-full w-[1ch] items-center justify-center text-center",
              ["z-30", "z-20", "z-10"][index],
            )}
            style={{
              animationDelay: `calc(var(--delay, 0.05s) * ${index})`,
              animationName: reducedStandalone ? "none" : undefined,
              transform: reducedStandalone ? `translateX(${restX}ch)` : undefined,
            }}
          >
            {glyph}
          </span>
        );
      })}
      <span className="sr-only">Loading</span>
    </span>
  );
}

export { ConveyorLoop };
