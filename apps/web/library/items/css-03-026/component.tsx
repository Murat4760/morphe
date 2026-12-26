"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "./tile-filter-flip.css";

export type TileFlipGridElement = HTMLUListElement & {
  tileFlip?: (contents: (Node | null)[], from?: Element | { x: number; y: number }) => void;
};

type TileFlipWindow = Window & {
  TileFilterFlip?: { setup?: (grid: HTMLUListElement) => void };
};

export type TileFlipGridProps = {
  children: ReactNode;
  ariaLabel: string;
  className?: string;
  onReady?: (grid: TileFlipGridElement) => void;
};

/**
 * React mount for the upstream tile-filter-flip markup and browser engine.
 * Children keep the exact upstream structure: li.tf-tile > div.tf-card > div.tf-face.
 */
export default function TileFlipGrid({ children, ariaLabel, className, onReady }: TileFlipGridProps) {
  const gridRef = useRef<TileFlipGridElement>(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return undefined;
    let active = true;

    import("./tile-filter-flip.js")
      .then(() => {
        if (!active || !grid.isConnected) return;
        (window as TileFlipWindow).TileFilterFlip?.setup?.(grid);
        if (grid.tileFlip) readyRef.current?.(grid);
      })
      .catch(() => {});

    return () => {
      active = false;
      grid.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
      delete grid.tileFlip;
    };
  }, []);

  return (
    <ul ref={gridRef} className={`tile-flip${className ? ` ${className}` : ""}`} aria-label={ariaLabel}>
      {children}
    </ul>
  );
}
