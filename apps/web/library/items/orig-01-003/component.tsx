"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";

export type ScoreBreakdownRow = {
  score: number;
  count: number;
};

type ScoreBreakdownBarsProps = {
  rows: ScoreBreakdownRow[];
  title?: string;
  footnote?: string;
  className?: string;
};

const numberFormat = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function normaliseRows(rows: ScoreBreakdownRow[]) {
  return rows
    .filter((row) => Number.isFinite(row.score) && Number.isFinite(row.count) && row.count >= 0)
    .map((row) => ({ score: Math.round(row.score), count: Math.round(row.count) }))
    .filter((row) => row.score >= 1 && row.score <= 5)
    .sort((a, b) => b.score - a.score);
}

export default function ScoreBreakdownBars({
  rows,
  title = "Guest scores",
  footnote = "Sample figures",
  className = "",
}: ScoreBreakdownBarsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const fillRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const reduced = usePreviewReducedMotion(rootRef);
  const reactId = useId().replace(/:/g, "");
  const cleanRows = normaliseRows(rows);
  const total = cleanRows.reduce((sum, row) => sum + row.count, 0);
  const weighted = cleanRows.reduce((sum, row) => sum + row.score * row.count, 0);
  const average = total ? weighted / total : 0;
  const signature = cleanRows.map((row) => `${row.score}:${row.count}`).join("|");

  useEffect(() => {
    if (reduced !== false || !total) return undefined;
    const animations = cleanRows.flatMap((row, index) => {
      const fill = fillRefs.current[index];
      if (!fill) return [];
      const ratio = total ? row.count / total : 0;
      return [
        fill.animate(
          [{ transform: "scaleX(0)" }, { transform: `scaleX(${ratio})` }],
          {
            duration: 950,
            delay: 90 + index * 70,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          },
        ),
      ];
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [reduced, total, signature]);

  if (!cleanRows.length || !total) {
    return (
      <div ref={rootRef} className={className}>
        <p className="text-[0.9em] text-steel">No review scores are available.</p>
      </div>
    );
  }

  return (
    <div ref={rootRef} className={className} data-score-total={total}>
      <div className="flex items-end justify-between gap-[1em]">
        <div className="min-w-0">
          <p className="text-[0.72em] font-semibold uppercase tracking-[0.06em] text-steel">{title}</p>
          <p className="mt-[0.2em] text-[0.72em] leading-none text-steel">{footnote}</p>
        </div>
        <div className="shrink-0 text-right tabular-nums">
          <p className="leading-none">
            <span className="text-[1.7em] font-bold">{numberFormat.format(average)}</span>
            <span className="text-[0.78em] font-semibold text-steel"> / 5</span>
          </p>
          <p className="mt-[0.15em] text-[0.68em] leading-none text-steel">{total} reviews</p>
        </div>
      </div>

      <div className="mt-[0.65em] space-y-[0.34em]">
        {cleanRows.map((row, index) => {
          const labelId = `${reactId}-score-${row.score}`;
          const ratio = total ? row.count / total : 0;
          return (
            <div
              key={row.score}
              role="meter"
              aria-labelledby={labelId}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={row.count}
              aria-valuetext={`${row.count} sample reviews gave ${row.score} out of 5`}
              className="grid grid-cols-[1.1em_minmax(0,1fr)_2.1em] items-center gap-[0.45em] tabular-nums"
            >
              <span id={labelId} className="text-[0.82em] font-semibold leading-none">
                {row.score}
                <span className="sr-only"> out of 5</span>
              </span>
              <span aria-hidden="true" className="block h-[0.55em] overflow-hidden rounded-full bg-rail/45">
                <span
                  ref={(element) => {
                    fillRefs.current[index] = element;
                  }}
                  className="block h-full w-full origin-left rounded-full bg-plate"
                  style={{ transform: `scaleX(${ratio})` }}
                />
              </span>
              <span className="text-right text-[0.76em] font-semibold leading-none">{row.count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
