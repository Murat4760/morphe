"use client";

import { useCallback, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import "./most-ordered-chart.css";

export type MostOrderedEntry = {
  id: string;
  name: string;
  count: number;
  previousRank: number | null;
};

export type MostOrderedChartProps = {
  entries: MostOrderedEntry[];
  title?: string;
  label?: string;
  duration?: number;
};

function useReducedMotionPreference() {
  const subscribe = useCallback((onChange: () => void) => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function moveText(previousRank: number | null, currentRank: number) {
  if (previousRank === null) return "new";
  const difference = previousRank - currentRank;
  if (difference > 0) return `up ${difference}`;
  if (difference < 0) return `down ${Math.abs(difference)}`;
  return "same";
}

const easeOut = (value: number) => 1 - Math.pow(1 - value, 3);

export default function MostOrderedChart({
  entries,
  title = "Most ordered this week",
  label = "Sample counts",
  duration = 640,
}: MostOrderedChartProps) {
  const rootRef = useRef<HTMLElement>(null);
  const rowRefs = useRef(new Map<string, HTMLLIElement>());
  const firstPositions = useRef(new Map<string, number>());
  const animationRef = useRef(0);
  const reduced = useReducedMotionPreference();
  const [insidePreview, setInsidePreview] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<"previous" | "current">("previous");
  const still = reduced && insidePreview === false;

  useLayoutEffect(() => {
    setInsidePreview(Boolean(rootRef.current?.closest("[data-preview-item]")));
  }, []);

  const previousOrder = useMemo(
    () =>
      entries
        .map((entry, index) => ({ entry, index }))
        .sort((a, b) => (a.entry.previousRank ?? 1000 + a.index) - (b.entry.previousRank ?? 1000 + b.index))
        .map(({ entry }) => entry),
    [entries],
  );
  const visibleEntries = phase === "current" || still ? entries : previousOrder;
  const maxCount = Math.max(1, ...entries.map((entry) => entry.count));
  const rankById = new Map(entries.map((entry, index) => [entry.id, index + 1]));

  const rowRef = (id: string) => (node: HTMLLIElement | null) => {
    if (node) rowRefs.current.set(id, node);
    else rowRefs.current.delete(id);
  };

  const measure = useCallback(() => {
    const positions = new Map<string, number>();
    rowRefs.current.forEach((node, id) => positions.set(id, node.getBoundingClientRect().top));
    return positions;
  }, []);

  useLayoutEffect(() => {
    if (still) {
      setPhase("current");
      return undefined;
    }
    if (phase !== "previous") return undefined;
    firstPositions.current = measure();
    const frame = requestAnimationFrame(() => setPhase("current"));
    return () => cancelAnimationFrame(frame);
  }, [measure, phase, still]);

  useLayoutEffect(() => {
    if (phase !== "current" || still) return undefined;
    const moves = entries
      .map((entry) => {
        const node = rowRefs.current.get(entry.id);
        const first = firstPositions.current.get(entry.id);
        if (!node || first === undefined) return null;
        return { node, distance: first - node.getBoundingClientRect().top };
      })
      .filter((move): move is { node: HTMLLIElement; distance: number } => Boolean(move && Math.abs(move.distance) > 0.5));

    if (!moves.length) return undefined;
    let start = 0;
    const paint = (time: number) => {
      if (!start) start = time;
      const progress = Math.min(1, (time - start) / Math.max(1, duration));
      const remaining = 1 - easeOut(progress);
      for (const move of moves) move.node.style.transform = `translateY(${move.distance * remaining}px)`;
      if (progress < 1) {
        animationRef.current = requestAnimationFrame(paint);
      } else {
        for (const move of moves) move.node.style.transform = "";
        animationRef.current = 0;
      }
    };
    animationRef.current = requestAnimationFrame(paint);
    return () => {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = 0;
      for (const move of moves) move.node.style.transform = "";
    };
  }, [duration, entries, phase, still]);

  return (
    <section className="moc" aria-label={title} ref={rootRef}>
      <div className="moc-card">
        <div className="moc-head">
          <div>
            <p className="moc-label">{label}</p>
            <h2 className="moc-title">{title}</h2>
          </div>
          <span className="moc-week">This week</span>
        </div>

        <ol className="moc-list">
          {visibleEntries.map((entry) => {
            const rank = rankById.get(entry.id) ?? 0;
            const movement = moveText(entry.previousRank, rank);
            return (
              <li className="moc-row" data-move={movement} key={entry.id} ref={rowRef(entry.id)}>
                <span className="moc-rank">{rank}</span>
                <span className="moc-namebox">
                  <span className="moc-name">{entry.name}</span>
                  <span className="moc-move">{movement}</span>
                </span>
                <span className="moc-count">
                  <span className="moc-count-number">{entry.count}</span>
                  <span className="moc-count-word">orders</span>
                </span>
                <span className="moc-bar" aria-hidden="true">
                  <span style={{ transform: `scaleX(${Math.max(0, Math.min(1, entry.count / maxCount))})` }} />
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
