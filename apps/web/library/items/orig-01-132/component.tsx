"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";

import "./scores-by-source-table.css";

export type ReviewSourceScore = {
  id: string;
  source: string;
  score: number;
  count: number;
  newest: string;
};

type ScoresBySourceTableProps = {
  rows: ReviewSourceScore[];
  autoDemo?: boolean;
  className?: string;
};

type SortKey = "source" | "score" | "count" | "newest";
type SortDirection = "asc" | "desc";

type SortState = {
  key: SortKey;
  direction: SortDirection;
};

const initialSort: SortState = { key: "score", direction: "desc" };
const collator = new Intl.Collator("en", { sensitivity: "base" });
const countFormat = new Intl.NumberFormat("en-GB");
const scoreFormat = new Intl.NumberFormat("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

function usePreviewMotion(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const inPreview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      setAllowed(!query.matches || inPreview);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

function sortableDate(value: string) {
  return new Date(`${value}T12:00:00`).getTime();
}

function displayDate(value: string) {
  return dateFormat.format(new Date(`${value}T12:00:00`));
}

function directionFor(key: SortKey): SortDirection {
  return key === "source" ? "asc" : "desc";
}

export default function ScoresBySourceTable({
  rows,
  autoDemo = false,
  className = "",
}: ScoresBySourceTableProps) {
  const rootRef = useRef<HTMLElement>(null);
  const firstRectsRef = useRef(new Map<string, DOMRect>());
  const animationsRef = useRef(new Set<Animation>());
  const interactedRef = useRef(false);
  const motionAllowed = usePreviewMotion(rootRef);
  const [sort, setSort] = useState<SortState>(initialSort);
  const [announcement, setAnnouncement] = useState("");

  const weightedAverage = useMemo(() => {
    const totalCount = rows.reduce((total, row) => total + Math.max(0, row.count), 0);
    if (!totalCount) return 0;
    return rows.reduce((total, row) => total + row.score * Math.max(0, row.count), 0) / totalCount;
  }, [rows]);

  const orderedRows = useMemo(() => {
    const factor = sort.direction === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      if (sort.key === "source") return collator.compare(a.source, b.source) * factor;
      if (sort.key === "newest") return (sortableDate(a.newest) - sortableDate(b.newest)) * factor;
      return (a[sort.key] - b[sort.key]) * factor;
    });
  }, [rows, sort]);

  const capturePositions = useCallback(() => {
    const positions = new Map<string, DOMRect>();
    const root = rootRef.current;
    if (!root) return positions;
    root.querySelectorAll<HTMLElement>("[data-sst-row]").forEach((element) => {
      const rect = element.getBoundingClientRect();
      const id = element.dataset.sstRow;
      if (id && rect.width > 0 && rect.height > 0) positions.set(id, rect);
    });
    return positions;
  }, []);

  const cancelAnimations = useCallback(() => {
    for (const animation of animationsRef.current) animation.cancel();
    animationsRef.current.clear();
  }, []);

  useEffect(() => cancelAnimations, [cancelAnimations]);

  const applySort = useCallback((key: SortKey, forcedDirection?: SortDirection) => {
    firstRectsRef.current = capturePositions();
    cancelAnimations();
    setSort((current) => {
      const direction = forcedDirection ?? (current.key === key
        ? current.direction === "asc" ? "desc" : "asc"
        : directionFor(key));
      if (current.key === key && current.direction === direction) return current;
      return { key, direction };
    });
  }, [cancelAnimations, capturePositions]);

  const applySortRef = useRef(applySort);
  useEffect(() => {
    applySortRef.current = applySort;
  }, [applySort]);

  useEffect(() => {
    if (!autoDemo || motionAllowed !== true || rows.length < 2) return undefined;
    const timer = window.setTimeout(() => {
      if (!interactedRef.current) applySortRef.current("count", "desc");
    }, 680);
    return () => window.clearTimeout(timer);
  }, [autoDemo, motionAllowed, rows.length]);

  useEffect(() => {
    const labels: Record<SortKey, string> = {
      source: "source",
      score: "score",
      count: "review count",
      newest: "newest review date",
    };
    setAnnouncement(`Sorted by ${labels[sort.key]}, ${sort.direction === "asc" ? "ascending" : "descending"}.`);
  }, [sort]);

  useLayoutEffect(() => {
    const firstRects = firstRectsRef.current;
    firstRectsRef.current = new Map();
    const root = rootRef.current;
    if (!root || !firstRects.size || motionAllowed !== true) return undefined;

    root.querySelectorAll<HTMLElement>("[data-sst-row]").forEach((element) => {
      const id = element.dataset.sstRow;
      const first = id ? firstRects.get(id) : null;
      if (!first) return;
      const last = element.getBoundingClientRect();
      const dy = first.top - last.top;
      const dx = first.left - last.left;
      if (!dx && !dy) return;
      const animation = element.animate(
        [
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: "translate(0px, 0px)" },
        ],
        { duration: 260, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      );
      animationsRef.current.add(animation);
      animation.finished
        .then(() => animationsRef.current.delete(animation))
        .catch(() => animationsRef.current.delete(animation));
    });
    return undefined;
  }, [orderedRows, motionAllowed]);

  if (!rows.length) {
    return (
      <section ref={rootRef} className={`sst ${className}`.trim()}>
        <p className="sst-empty">No review scores are available.</p>
      </section>
    );
  }

  const chooseSort = (key: SortKey) => {
    interactedRef.current = true;
    applySort(key);
  };

  const sortButton = (key: SortKey, label: string) => (
    <button
      type="button"
      className="sst-sort-button"
      data-active={sort.key === key}
      aria-pressed={sort.key === key}
      onClick={() => chooseSort(key)}
    >
      {label}
      <span aria-hidden="true">{sort.key === key ? (sort.direction === "asc" ? " ↑" : " ↓") : ""}</span>
    </button>
  );

  return (
    <section
      ref={rootRef}
      className={`sst ${className}`.trim()}
      aria-label="Review scores by source"
      onPointerDown={() => {
        interactedRef.current = true;
      }}
      onFocusCapture={() => {
        interactedRef.current = true;
      }}
    >
      <div className="sst-card">
        <header className="sst-head">
          <div className="sst-heading">
            <p className="sst-kicker">Sample figures</p>
            <h2 className="sst-title">Review scores</h2>
          </div>
          <p className="sst-average" aria-label={`Weighted average ${scoreFormat.format(weightedAverage)} out of 5`}>
            <strong>{scoreFormat.format(weightedAverage)}</strong>
            <span>weighted</span>
          </p>
        </header>

        <div className="sst-wide">
          <table className="sst-table">
            <caption className="sst-sr-only">Scores, review counts and newest review dates by generic source</caption>
            <thead>
              <tr>
                {([
                  ["source", "Source"],
                  ["score", "Score"],
                  ["count", "Count"],
                  ["newest", "Newest"],
                ] as Array<[SortKey, string]>).map(([key, label]) => (
                  <th key={key} scope="col" aria-sort={sort.key === key ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
                    <button type="button" className="sst-head-button" onClick={() => chooseSort(key)}>
                      {label}
                      <span aria-hidden="true">{sort.key === key ? (sort.direction === "asc" ? " ↑" : " ↓") : ""}</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orderedRows.map((row) => (
                <tr key={row.id} data-sst-row={row.id}>
                  <th scope="row">{row.source}</th>
                  <td className="sst-number sst-score">{scoreFormat.format(row.score)}</td>
                  <td className="sst-number">{countFormat.format(row.count)}</td>
                  <td className="sst-number sst-date">{displayDate(row.newest)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="sst-narrow">
          <div className="sst-sort-row" aria-label="Sort scores">
            {sortButton("source", "Source")}
            {sortButton("score", "Score")}
            {sortButton("count", "Count")}
            {sortButton("newest", "Date")}
          </div>
          <div className="sst-row-list">
            {orderedRows.map((row) => (
              <article key={row.id} className="sst-row" data-sst-row={row.id}>
                <div className="sst-row-source">
                  <h3>{row.source}</h3>
                  <p>Newest {displayDate(row.newest)}</p>
                </div>
                <p className="sst-row-score">
                  <span className="sst-sr-only">Score </span>{scoreFormat.format(row.score)}
                </p>
                <p className="sst-row-count">
                  {countFormat.format(row.count)}<span> reviews</span>
                </p>
              </article>
            ))}
          </div>
        </div>
        <p className="sst-sr-only" role="status">{announcement}</p>
      </div>
    </section>
  );
}
