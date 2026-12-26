"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import "./branch-differences-table.css";

export type DifferenceBranch = {
  id: string;
  name: string;
};

export type DifferenceRow = {
  id: string;
  label: string;
  values: string[];
};

type BranchDifferencesTableProps = {
  branches: DifferenceBranch[];
  rows: DifferenceRow[];
  title?: string;
  autoDemo?: boolean;
  className?: string;
};

const narrowQueryWidth = 680;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useIsomorphicLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

function sameValues(values: Array<string | undefined>) {
  if (values.length < 2) return true;
  const first = values[0]?.trim().toLowerCase() ?? "";
  return values.every((value) => (value?.trim().toLowerCase() ?? "") === first);
}

export default function BranchDifferencesTable({
  branches,
  rows,
  title = "Branch differences",
  autoDemo = false,
  className = "",
}: BranchDifferencesTableProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const branchList = branches.slice(0, 3);
  const [selectedSecond, setSelectedSecond] = useState(1);
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const [narrow, setNarrow] = useState<boolean | null>(null);
  const interruptedRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const measure = () => {
      const style = window.getComputedStyle(root);
      const contentWidth = root.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      setNarrow(contentWidth < narrowQueryWidth);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!autoDemo || reduced !== false || narrow === null) return undefined;
    const timer = window.setTimeout(() => {
      if (!interruptedRef.current) setOnlyDifferences(true);
    }, 680);
    return () => window.clearTimeout(timer);
  }, [autoDemo, reduced, narrow]);

  const secondIndex = Math.max(1, Math.min(selectedSecond, Math.max(1, branchList.length - 1)));
  const branchIndexes = branchList.map((_, index) => index);
  const visibleIndexes = narrow ? [0, secondIndex] : branchIndexes;
  const rowsWithState = rows.map((row) => {
    const matching = sameValues(visibleIndexes.map((index) => row.values[index]));
    return { row, matching, hidden: onlyDifferences && matching };
  });
  const hiddenCount = rowsWithState.filter(({ hidden }) => hidden).length;

  const chooseSecond = (value: number) => {
    interruptedRef.current = true;
    setSelectedSecond(value);
  };

  const toggleDifferences = () => {
    interruptedRef.current = true;
    setOnlyDifferences((current) => !current);
  };

  return (
    <section
      ref={rootRef}
      className={`bdt ${className}`.trim()}
      aria-label={title}
      data-count={branchList.length}
      data-filtered={onlyDifferences}
      data-motion={reduced === false ? "full" : "reduced"}
      data-second={secondIndex}
    >
      <div className="bdt-card">
        <div className="bdt-controls">
          <label className="bdt-picker">
            <span>With</span>
            <select
              name="compare-branch"
              autoComplete="off"
              value={secondIndex}
              onChange={(event) => chooseSecond(Number(event.target.value))}
            >
              {branchList.slice(1).map((branch, index) => (
                <option value={index + 1} key={branch.id}>{branch.name}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            role="switch"
            aria-checked={onlyDifferences}
            className="bdt-switch"
            data-on={onlyDifferences}
            onClick={toggleDifferences}
          >
            <span className="bdt-switch-copy">Only differences</span>
            <span className="bdt-track" aria-hidden="true"><span /></span>
          </button>
        </div>

        {branchList.length >= 2 ? (
          <div className="bdt-table" role="table" aria-label="Branches compared by visit details">
            <div className="bdt-head" role="rowgroup">
              <div className="bdt-row bdt-row-head" role="row">
                <div className="bdt-cell bdt-label" role="columnheader">Detail</div>
                {branchList.map((branch, index) => (
                  <div className="bdt-cell bdt-branch" data-branch={index} role="columnheader" key={branch.id}>
                    {branch.name}
                  </div>
                ))}
              </div>
            </div>
            <div className="bdt-body" role="rowgroup">
              {rowsWithState.map(({ row, matching, hidden }) => (
                <div
                  className="bdt-row"
                  role="row"
                  data-hidden={hidden}
                  data-matching={matching}
                  aria-hidden={hidden || undefined}
                  key={row.id}
                >
                  <div className="bdt-cell bdt-label" role="rowheader">{row.label}</div>
                  {branchList.map((branch, index) => (
                    <div className="bdt-cell" data-branch={index} role="cell" key={branch.id}>
                      {row.values[index] ?? "Not listed"}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="bdt-empty">Add at least two branches to compare them.</p>
        )}
        {onlyDifferences && hiddenCount > 0 ? (
          <p className="bdt-filter-note" aria-hidden="true">
            {hiddenCount} matching {hiddenCount === 1 ? "row" : "rows"} hidden.
          </p>
        ) : null}
        <p className="bdt-status" role="status">
          {onlyDifferences
            ? `${hiddenCount} matching ${hiddenCount === 1 ? "row" : "rows"} hidden.`
            : `All ${rows.length} rows shown.`}
        </p>
      </div>
    </section>
  );
}
