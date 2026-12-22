"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { setupPullCord } from "./pull-cord";
import "./pull-cord.css";

export type PullCordLightingProps = {
  target?: string;
  length?: number;
  beads?: number;
  on?: string;
  off?: string;
  label?: string;
  describedBy?: string;
  className?: string;
};

export default function PullCordLighting({
  target = "html",
  length = 104,
  beads = 14,
  on = "light",
  off = "dark",
  label = "Light theme",
  describedBy,
  className = "",
}: PullCordLightingProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    return setupPullCord(root);
  }, [target, length, beads, on, off]);

  return (
    <div
      ref={rootRef}
      className={`pull-cord ${className}`.trim()}
      data-target={target}
      data-length={length}
      data-beads={beads}
      data-on={on}
      data-off={off}
      style={{ "--pull-length": `${length}px` } as CSSProperties}
    >
      <button
        type="button"
        className="pull-handle"
        role="switch"
        aria-checked="true"
        aria-label={label}
        aria-describedby={describedBy}
      />
    </div>
  );
}
