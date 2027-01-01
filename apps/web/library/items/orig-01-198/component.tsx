"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import "./baking-tray-count.css";

export type BakingTrayCountProps = {
  count?: number;
  total?: number;
  initialCount?: number;
  updatedAt?: string;
  title?: string;
  className?: string;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const clampCount = (value: number, total: number) => Math.max(0, Math.min(total, Math.round(value)));

export default function BakingTrayCount({
  count = 8,
  total = 12,
  initialCount,
  updatedAt = "time not recorded",
  title = "Buns on the tray",
  className = "",
}: BakingTrayCountProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const safeTotal = Math.max(1, Math.min(12, Math.round(total)));
  const target = clampCount(count, safeTotal);
  const firstCount = clampCount(initialCount ?? safeTotal, safeTotal);
  const [visibleCount, setVisibleCount] = useState(firstCount);

  useEffect(() => {
    if (reduced === null) return undefined;
    if (reduced) {
      setVisibleCount(target);
      return undefined;
    }

    let interval = 0;
    const start = window.setTimeout(() => {
      interval = window.setInterval(() => {
        setVisibleCount((current) => {
          if (current === target) {
            window.clearInterval(interval);
            interval = 0;
            return current;
          }
          return current + (current < target ? 1 : -1);
        });
      }, 230);
    }, 250);

    return () => {
      window.clearTimeout(start);
      if (interval) window.clearInterval(interval);
    };
  }, [reduced, target]);

  const buns = useMemo(() => {
    const columns = Math.min(4, safeTotal);
    const rows = Math.ceil(safeTotal / columns);
    return Array.from({ length: safeTotal }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = 38 + ((column + 0.5) / columns) * 244;
      const y = rows === 1 ? 105 : 45 + (row / (rows - 1)) * 118;
      return { index, x, y };
    });
  }, [safeTotal]);

  return (
    <section ref={rootRef} className={`btc ${className}`.trim()} aria-label={`${target} of ${safeTotal} buns left`}>
      <div className="btc-card">
        <div className="btc-head">
          <h2>{title}</h2>
          <span>tray of {safeTotal}</span>
        </div>

        <svg className="btc-tray" viewBox="0 0 320 210" aria-hidden="true" focusable="false">
          <rect className="btc-pan" x="20" y="16" width="280" height="178" rx="24" />
          <path className="btc-rim" d="M42 30h236M42 180h236" />
          {buns.map(({ index, x, y }) => {
            const empty = index >= visibleCount;
            return (
              <g key={index}>
                <ellipse className="btc-shadow" cx={x} cy={y + 5} rx="24" ry="19" />
                <g className="btc-bun" data-empty={empty ? "true" : "false"}>
                  <ellipse cx={x} cy={y} rx="24" ry="20" />
                  <path d={`M${x - 12} ${y - 5}c6-6 18-6 24 0M${x - 14} ${y + 5}c7 5 21 5 28 0`} />
                  <circle cx={x - 7} cy={y - 10} r="1.4" />
                  <circle cx={x + 7} cy={y - 10} r="1.4" />
                </g>
              </g>
            );
          })}
        </svg>

        <div className="btc-status">
          <strong aria-hidden="true">
            {visibleCount} of {safeTotal} buns left
          </strong>
          <span className="btc-sr-only" role="status">
            {target} of {safeTotal} buns left
          </span>
          <span>Set {updatedAt}</span>
        </div>
      </div>
    </section>
  );
}
