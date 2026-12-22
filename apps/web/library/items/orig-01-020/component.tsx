"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";

import "./promo-qa-panel.css";

export type PromoQaStatus = "pass" | "warn" | "fail";

export type PromoQaResult = {
  value: string;
  status: PromoQaStatus;
  reason: string;
};

export type PromoQaReport = {
  length: PromoQaResult;
  aspect: PromoQaResult;
  captions: PromoQaResult;
  loudness: PromoQaResult;
  endCard: PromoQaResult;
};

type PromoQaImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

type PromoQaPanelProps = {
  report: PromoQaReport;
  title?: string;
  autoRun?: boolean;
  stepMs?: number;
  image?: PromoQaImage;
  className?: string};
 
type Check = PromoQaResult & {
  id: keyof PromoQaReport;
  label: string;
};

type Progress = {
  started: boolean;
  running: boolean;
  visible: number;
};

const labels: Array<[keyof PromoQaReport, string]> = [
  ["length", "Length"],
  ["aspect", "Aspect"],
  ["captions", "Captions"],
  ["loudness", "Loudness"],
  ["endCard", "End card"],
];

function StatusIcon({ state }: { state: PromoQaStatus | "pending" | "running" }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false" className={`promo-qa-panel__icon promo-qa-panel__icon--${state}`}>
      {state === "pass" && (
        <g {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="m8.4 12.3 2.4 2.4 4.8-5" />
        </g>
      )}
      {state === "warn" && (
        <g {...common}>
          <path d="M12 4.5 20 19H4Z" />
          <path d="M12 9.5v4" />
          <path d="M12 16.5h.01" />
        </g>
      )}
      {state === "fail" && (
        <g {...common}>
          <circle cx="12" cy="12" r="8" />
          <path d="m9 9 6 6" />
          <path d="m15 9-6 6" />
        </g>
      )}
      {state === "pending" && (
        <g {...common}>
          <circle cx="12" cy="12" r="7" strokeDasharray="2.5 3" />
        </g>
      )}
      {state === "running" && (
        <g {...common}>
          <circle cx="12" cy="12" r="7" />
          <path d="M12 5a7 7 0 0 1 7 7" />
        </g>
      )}
    </svg>
  );
}

export default function PromoQaPanel({
  report,
  title = "Promo QA",
  autoRun = false,
  stepMs = 320,
  image,
  className = "",
}: PromoQaPanelProps) {
  const checks = useMemo<Check[]>(
    () =>
      labels.map(([id, label]) => ({
        id,
        label,
        ...report[id],
      })),
    [report],
  );
  const headingId = useId();
  const [progress, setProgress] = useState<Progress>({ started: false, running: false, visible: 0 });
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const clearTimers = useCallback(() => {
    for (const timer of timersRef.current) clearTimeout(timer);
    timersRef.current = [];
  }, []);

  const startRun = useCallback(() => {
    clearTimers();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setProgress({ started: true, running: false, visible: checks.length });
      return;
    }

    setProgress({ started: true, running: true, visible: 0 });
    checks.forEach((_, index) => {
      const timer = setTimeout(() => {
        setProgress((current) => {
          if (!current.started) return current;
          const visible = Math.max(current.visible, index + 1);
          return {
            started: true,
            visible,
            running: index + 1 < checks.length,
          };
        });
      }, stepMs * (index + 1));
      timersRef.current.push(timer);
    });
  }, [checks, clearTimers, stepMs]);

  useEffect(() => {
    if (!autoRun) return undefined;
    const starter = setTimeout(startRun, 260);
    return () => clearTimeout(starter);
  }, [autoRun, startRun]);

  useEffect(() => clearTimers, [clearTimers]);

  const finished = progress.started && !progress.running && progress.visible >= checks.length;
  const counts = checks.reduce(
    (total, check) => {
      total[check.status] += 1;
      return total;
    },
    { pass: 0, warn: 0, fail: 0 },
  );
  const summary = finished
    ? `${counts.pass} pass, ${counts.warn} warn, ${counts.fail} fail`
    : progress.running
      ? "Checking sample values"
      : "Sample values, no media analysed";

  return (
    <section className={`promo-qa-panel ${className}`.trim()} aria-labelledby={headingId}>
      <div className="promo-qa-panel__header">
        {image && (
          <img
            className="promo-qa-panel__image"
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
          />
        )}
        <div className="promo-qa-panel__heading">
          <h2 id={headingId}>{title}</h2>
          <p role="status">{summary}</p>
        </div>
        <button
          type="button"
          className="promo-qa-panel__run"
          disabled={progress.running}
          onClick={startRun}
        >
          {progress.running ? "Checking…" : progress.started ? "Run again" : "Run checks"}
        </button>
      </div>

      <ol className="promo-qa-panel__list" aria-label="Promo checks">
        {checks.map((check, index) => {
          const shown = progress.started && index < progress.visible;
          const active = progress.running && index === progress.visible;
          const state: PromoQaStatus | "pending" | "running" = shown ? check.status : active ? "running" : "pending";
          const reason = shown ? check.reason : active ? "Checking now" : "Waiting";
          return (
            <li key={check.id} className="promo-qa-panel__row" data-state={state}>
              <StatusIcon state={state} />
              <span className="promo-qa-panel__label">{check.label}</span>
              <span className="promo-qa-panel__reason" title={shown ? `${check.value}: ${check.reason}` : undefined}>
                {reason}
              </span>
              <span className="promo-qa-panel__state">{shown ? check.status : active ? "now" : "wait"}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
