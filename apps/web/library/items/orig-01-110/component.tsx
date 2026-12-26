"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";

import "./season-open-strip.css";

export type SeasonMonthState = "open" | "short" | "closed";

export type SeasonMonth = {
  name: string;
  short: string;
  state: SeasonMonthState;
};

type SeasonOpenStripProps = {
  months: SeasonMonth[];
  sentence: string;
  detail?: string;
  currentMonth?: number;
  currentDay?: number;
  currentYear?: number;
  className?: string;
};

const stateLabels: Record<SeasonMonthState, string> = {
  open: "Open",
  short: "Short hours",
  closed: "Closed",
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

const subscribeToDate = () => () => {};

// Empty on the server so a prerendered page never bakes in the build date.
function useDeviceDate() {
  return useSyncExternalStore(subscribeToDate, () => new Date().toDateString(), () => "");
}

function useFullMotion(rootRef: RefObject<HTMLElement | null>) {
  const [fullMotion, setFullMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setFullMotion(Boolean(!query.matches || rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return fullMotion;
}

export default function SeasonOpenStrip({
  months,
  sentence,
  detail,
  currentMonth,
  currentDay,
  currentYear,
  className = "",
}: SeasonOpenStripProps) {
  const rootRef = useRef<HTMLElement>(null);
  const fullMotion = useFullMotion(rootRef);
  const deviceDate = useDeviceDate();
  const count = months.length;

  if (!count) {
    return (
      <section ref={rootRef} className={`sos ${className}`.trim()}>
        <p className="sos-empty">No season calendar is available.</p>
      </section>
    );
  }

  const now = deviceDate ? new Date(deviceDate) : null;
  const usesCurrentDate = currentMonth === undefined;
  const dated = !usesCurrentDate || now !== null;
  const current = clamp(currentMonth ?? now?.getMonth() ?? 0, 0, count - 1);
  const year = currentYear ?? now?.getFullYear() ?? 2000;
  const daysInMonth = new Date(year, current + 1, 0).getDate();
  const explicitDay = currentDay ?? (usesCurrentDate ? now?.getDate() : undefined);
  const dayFraction = explicitDay === undefined ? 0.5 : (clamp(explicitDay, 1, daysInMonth) - 0.5) / daysInMonth;
  const markerOffset = current + dayFraction - 0.5;
  const currentEntry = months[current];
  const edge = current <= 1 ? "start" : current >= count - 2 ? "end" : "middle";
  const markerStyle = {
    "--sos-x": `${markerOffset * 100}%`,
    width: `${100 / count}%`,
  } as CSSProperties;

  return (
    <section
      ref={rootRef}
      className={`sos ${className}`.trim()}
      data-motion={fullMotion ? "full" : "reduced"}
      aria-label="Season opening strip"
    >
      <div className="sos-shell">
        <header className="sos-head">
          <div className="sos-title">
            <span>Season</span>
            <strong>Opening months</strong>
          </div>
          <div className="sos-legend" aria-label="Season state key">
            {(["open", "short", "closed"] as SeasonMonthState[]).map((state) => (
              <span className="sos-key" key={state}>
                <i data-state={state} aria-hidden="true" />
                {stateLabels[state]}
              </span>
            ))}
          </div>
        </header>

        <div className="sos-bar-wrap">
          {dated && (
            <div className="sos-marker" data-edge={edge} style={markerStyle} aria-hidden="true">
              <span>Today</span>
              <i />
            </div>
          )}
          <div className="sos-bar" role="list" aria-label="Opening state by month">
            {months.map((month, index) => (
              <div
                className="sos-month"
                data-state={month.state}
                data-current={dated && index === current}
                key={month.name}
                role="listitem"
                aria-label={`${month.name}: ${stateLabels[month.state]}`}
              >
                <span aria-hidden="true">{month.short.slice(0, 1)}</span>
                <i aria-hidden="true" />
              </div>
            ))}
          </div>
        </div>

        <div className="sos-copy">
          <p className="sos-sentence">{sentence}</p>
          {detail && <p className="sos-detail">{detail}</p>}
        </div>
        {dated && (
          <p className="sos-sr-only">
            Today falls in {currentEntry.name}, which is marked as {stateLabels[currentEntry.state].toLowerCase()}.
          </p>
        )}
      </div>
    </section>
  );
}
