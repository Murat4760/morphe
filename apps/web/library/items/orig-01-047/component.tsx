"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";

import "./export-queue-progress.css";

export type ExportQueueRow = {
  id: string;
  label: string;
  detail: string;
  shape: "portrait" | "square" | "wide";
  durationMs: number;
  size: string;
};

type RowStatus = "pending" | "running" | "done" | "cancelled";

type RuntimeEntry = {
  status: RowStatus;
  progress: number;
};

type Runtime = {
  cycle: number;
  activeId: string | null;
  complete: boolean;
  entries: Record<string, RuntimeEntry>;
};

type ExportQueueProgressProps = {
  rows: ExportQueueRow[];
  title?: string;
  autoRestart?: boolean;
  restartDelayMs?: number;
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

function initialRuntime(rows: ExportQueueRow[], cycle: number): Runtime {
  const entries: Runtime["entries"] = {};
  rows.forEach((row, index) => {
    entries[row.id] = {
      status: index === 0 ? "running" : "pending",
      progress: 0,
    };
  });
  return {
    cycle,
    activeId: rows[0]?.id ?? null,
    complete: rows.length === 0,
    entries,
  };
}

function nextPendingRow(rows: ExportQueueRow[], entries: Runtime["entries"], afterId: string) {
  const start = rows.findIndex((row) => row.id === afterId);
  for (let index = Math.max(0, start + 1); index < rows.length; index += 1) {
    if (entries[rows[index].id]?.status === "pending") return rows[index];
  }
  return null;
}

function completeRow(current: Runtime, rowId: string, rows: ExportQueueRow[]): Runtime {
  const entry = current.entries[rowId];
  if (!entry || entry.status !== "running") return current;
  const entries: Runtime["entries"] = {
    ...current.entries,
    [rowId]: { status: "done", progress: 1 },
  };
  const next = nextPendingRow(rows, entries, rowId);
  if (next) entries[next.id] = { ...entries[next.id], status: "running" };
  return {
    ...current,
    entries,
    activeId: next?.id ?? null,
    complete: !next,
  };
}

function updateProgress(current: Runtime, rowId: string, progress: number): Runtime {
  const entry = current.entries[rowId];
  if (!entry || entry.status !== "running") return current;
  return {
    ...current,
    entries: {
      ...current.entries,
      [rowId]: { ...entry, progress },
    },
  };
}

function formatSecondsLeft(row: ExportQueueRow, progress: number) {
  return `${Math.max(0, Math.ceil(((1 - progress) * row.durationMs) / 1000))} s left`;
}

export default function ExportQueueProgress({
  rows,
  title = "Export queue",
  autoRestart = true,
  restartDelayMs = 2600,
  className = "",
}: ExportQueueProgressProps) {
  const rootRef = useRef<HTMLElement>(null);
  const headingId = useId();
  const reduced = useStandaloneReducedMotion(rootRef);
  const [runtime, setRuntime] = useState<Runtime>(() => initialRuntime(rows, 0));
  const userInteracted = useRef(false);

  useEffect(() => {
    userInteracted.current = false;
    setRuntime(initialRuntime(rows, 0));
  }, [rows]);

  useEffect(() => {
    const activeId = runtime.activeId;
    if (reduced === null || !activeId) return undefined;
    const row = rows.find((entry) => entry.id === activeId);
    if (!row || runtime.entries[activeId]?.status !== "running") return undefined;

    let frame = 0;
    let renderedProgress = -1;
    const started = performance.now();

    const tick = (now: number) => {
      const raw = Math.min(1, (now - started) / Math.max(1, row.durationMs));
      if (raw >= 1) {
        setRuntime((current) => completeRow(current, activeId, rows));
        return;
      }
      const progress = reduced ? Math.floor(raw * 4) / 4 : raw;
      const threshold = reduced ? 0.25 : 0.0005;
      if (Math.abs(progress - renderedProgress) >= threshold) {
        renderedProgress = progress;
        setRuntime((current) => updateProgress(current, activeId, progress));
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [runtime.activeId, runtime.cycle, rows, reduced]);

  useEffect(() => {
    if (!runtime.complete || !autoRestart || userInteracted.current) return undefined;
    const timer = setTimeout(() => {
      setRuntime((current) => initialRuntime(rows, current.cycle + 1));
    }, Math.max(0, restartDelayMs));
    return () => clearTimeout(timer);
  }, [runtime.complete, autoRestart, restartDelayMs, rows]);

  const cancelRow = (rowId: string) => {
    userInteracted.current = true;
    setRuntime((current) => {
      const entry = current.entries[rowId];
      if (!entry || (entry.status !== "running" && entry.status !== "pending")) return current;
      const entries: Runtime["entries"] = {
        ...current.entries,
        [rowId]: { ...entry, status: "cancelled" },
      };
      let { activeId, complete } = current;
      if (activeId === rowId) {
        const next = nextPendingRow(rows, entries, rowId);
        if (next) entries[next.id] = { ...entries[next.id], status: "running" };
        activeId = next?.id ?? null;
        complete = !next;
      }
      return { ...current, entries, activeId, complete };
    });
  };

  const doneCount = rows.filter((row) => runtime.entries[row.id]?.status === "done").length;
  const activeRow = rows.find((row) => row.id === runtime.activeId);
  const summary = runtime.complete
    ? userInteracted.current
      ? "Queue stopped"
      : "Queue complete"
    : activeRow
      ? `${activeRow.label} exporting`
      : "Queue waiting";

  return (
    <section ref={rootRef} className={`export-queue ${className}`.trim()} aria-labelledby={headingId}>
      <div className="export-queue__header">
        <h2 id={headingId}>{title}</h2>
        <p role="status">
          {summary} · {doneCount}/{rows.length} done
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="export-queue__empty">No exports queued.</p>
      ) : (
        <ol className="export-queue__list">
          {rows.map((row) => {
            const entry = runtime.entries[row.id] ?? { status: "pending" as const, progress: 0 };
            const percent = Math.round(entry.progress * 100);
            const running = entry.status === "running";
            const valueText = entry.status === "done" ? "100 percent, complete" : running ? `${percent} percent, ${formatSecondsLeft(row, entry.progress)}` : `${percent} percent`;
            return (
              <li className="export-queue__row" data-status={entry.status} key={row.id}>
                <span className="export-queue__shape" data-shape={row.shape} aria-hidden="true">
                  <span />
                </span>
                <div className="export-queue__main">
                  <div className="export-queue__line">
                    <span className="export-queue__label">{row.label}</span>
                    <span className="export-queue__detail">{row.detail}</span>
                  </div>
                  <div
                    className="export-queue__bar"
                    role="progressbar"
                    aria-label={`${row.label} export progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    aria-valuetext={valueText}
                  >
                    <span style={{ transform: `scaleX(${entry.progress})` }} />
                  </div>
                  <div className="export-queue__meta">
                    <span>
                      {entry.status === "done"
                        ? row.size
                        : entry.status === "cancelled"
                          ? "Cancelled"
                          : running
                            ? formatSecondsLeft(row, entry.progress)
                            : "Waiting"}
                    </span>
                    <span>{entry.status === "done" ? "Done" : `${percent}%`}</span>
                  </div>
                </div>
                <div className="export-queue__action">
                  {entry.status === "done" ? (
                    <span className="export-queue__done">
                      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                        <path d="m3.2 8.5 3 3 6.6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Done
                    </span>
                  ) : entry.status === "cancelled" ? (
                    <span className="export-queue__cancelled">Stopped</span>
                  ) : (
                    <button type="button" aria-label={`Cancel ${row.label} ${row.detail}`} onClick={() => cancelRow(row.id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
