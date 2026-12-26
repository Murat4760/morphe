"use client";

import { useId, useMemo, useRef, useState, useEffect, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

import "./rating-trend-line.css";

export type RatingMonth = {
  month: string;
  short: string;
  average: number;
  count: number;
  note?: string;
};

type RatingTrendLineProps = {
  months: RatingMonth[];
  activeMonth?: number;
  defaultActiveMonth?: number;
  onActiveMonthChange?: (index: number) => void;
  className?: string;
};

const VIEW_WIDTH = 280;
const VIEW_HEIGHT = 124;
const PLOT_X = 11;
const PLOT_TOP = 10;
const PLOT_BOTTOM = 110;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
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

export default function RatingTrendLine({
  months,
  activeMonth,
  defaultActiveMonth = 0,
  onActiveMonthChange,
  className = "",
}: RatingTrendLineProps) {
  const reactId = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLElement>(null);
  const chartRef = useRef<SVGSVGElement>(null);
  const [chartWidth, setChartWidth] = useState(VIEW_WIDTH);
  const fullMotion = useFullMotion(rootRef);
  const controlled = typeof activeMonth === "number";
  const [internalMonth, setInternalMonth] = useState(defaultActiveMonth);
  const count = months.length;
  const active = clamp(controlled ? activeMonth : internalMonth, 0, Math.max(0, count - 1));
  const detailsId = `rtl-${reactId}-details`;

  useEffect(() => {
    if (!count) return;
    const chartElement = chartRef.current;
    if (!chartElement) return;

    const updateWidth = () => {
      const rect = chartElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nextWidth = (rect.width / rect.height) * VIEW_HEIGHT;
      setChartWidth((currentWidth) => (Math.abs(nextWidth - currentWidth) > 0.1 ? nextWidth : currentWidth));
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(chartElement);
    return () => observer.disconnect();
  }, [count]);

  const chart = useMemo(() => {
    if (!count) return null;
    const values = months.map((month) => clamp(month.average, 1, 5));
    const lowValue = Math.min(...values);
    const highValue = Math.max(...values);
    const padding = Math.max(0.08, (highValue - lowValue) * 0.2);
    let low = Math.max(1, Math.floor((lowValue - padding) * 10) / 10);
    let high = Math.min(5, Math.ceil((highValue + padding) * 10) / 10);
    if (high - low < 0.4) {
      const middle = (high + low) / 2;
      low = Math.max(1, middle - 0.2);
      high = Math.min(5, middle + 0.2);
    }
    if (high <= low) high = low + 0.1;

    const xFor = (index: number) => {
      if (count === 1) return chartWidth / 2;
      return PLOT_X + (index * (chartWidth - PLOT_X * 2)) / (count - 1);
    };
    const yFor = (value: number) =>
      PLOT_TOP + ((high - clamp(value, low, high)) / (high - low)) * (PLOT_BOTTOM - PLOT_TOP);

    const points = months.map((month, index) => ({
      x: xFor(index),
      y: yFor(month.average),
      month,
    }));
    const line = points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ");
    const area = `${line} L${points[points.length - 1].x.toFixed(2)} ${PLOT_BOTTOM} L${points[0].x.toFixed(2)} ${PLOT_BOTTOM} Z`;
    return { points, line, area, low, high };
  }, [chartWidth, count, months]);

  if (!count || !chart) {
    return (
      <section ref={rootRef} className={`rtl ${className}`.trim()}>
        <p className="rtl-empty">No rating figures are available.</p>
      </section>
    );
  }

  const activeEntry = months[active];
  const notes = months
    .map((month, index) => ({ month, index }))
    .filter((entry) => Boolean(entry.month.note));

  const selectMonth = (index: number) => {
    const next = clamp(index, 0, count - 1);
    if (!controlled) setInternalMonth(next);
    onActiveMonthChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = active + 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = active - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = count - 1;
    if (next === null) return;
    event.preventDefault();
    selectMonth(next);
  };

  const selectFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = chartRef.current?.getBoundingClientRect() ?? event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const x = ((event.clientX - rect.left) / rect.width) * chartWidth;
    const step = count === 1 ? 0 : (chartWidth - PLOT_X * 2) / (count - 1);
    const index = count === 1 ? 0 : Math.round((x - PLOT_X) / step);
    selectMonth(index);
  };

  return (
    <section
      ref={rootRef}
      className={`rtl ${className}`.trim()}
      data-motion={fullMotion ? "full" : "reduced"}
      aria-label="Rating trend line"
    >
      <div className="rtl-shell">
        <header className="rtl-head">
          <div className="rtl-title">
            <span>Guest scores</span>
            <strong>Twelve months</strong>
          </div>
          <span className="rtl-scale">Scale 1-5</span>
        </header>

        <div
          className="rtl-chart-wrap"
          role="group"
          tabIndex={0}
          aria-label="Average score by month. Use the arrow keys to read each month."
          aria-describedby={detailsId}
          onKeyDown={handleKeyDown}
          onPointerDown={selectFromPointer}
          onPointerMove={selectFromPointer}
        >
          <svg ref={chartRef} className="rtl-chart" viewBox={`0 0 ${chartWidth} ${VIEW_HEIGHT}`} aria-hidden="true">
            {[0, 1, 2].map((row) => {
              const y = PLOT_TOP + (row * (PLOT_BOTTOM - PLOT_TOP)) / 2;
              return <line className="rtl-grid" key={row} x1={PLOT_X} x2={chartWidth - PLOT_X} y1={y} y2={y} />;
            })}
            <path className="rtl-area" d={chart.area} />
            {notes.map(({ month, index }) => (
              <line
                className="rtl-note-line"
                key={`${month.month}-note`}
                x1={chart.points[index].x}
                x2={chart.points[index].x}
                y1={PLOT_TOP}
                y2={PLOT_BOTTOM}
              />
            ))}
            <line
              className="rtl-active-line"
              x1={chart.points[active].x}
              x2={chart.points[active].x}
              y1={PLOT_TOP}
              y2={PLOT_BOTTOM}
            />
            <path className="rtl-line" d={chart.line} pathLength={1000} />
            {chart.points.map((point, index) => (
              <circle
                className="rtl-point"
                data-active={index === active}
                key={point.month.month}
                cx={point.x}
                cy={point.y}
                r={index === active ? 4 : 2.5}
              />
            ))}
          </svg>
          {notes.map(({ month, index }) => (
            <span
              className="rtl-note"
              key={`${month.month}-note-label`}
              style={{ left: `${(chart.points[index].x / chartWidth) * 100}%` }}
            >
              {month.note}
            </span>
          ))}
          <div className="rtl-months" aria-hidden="true">
            {months.map((month, index) => (
              <span
                data-active={index === active}
                key={month.month}
                style={{ left: `${(chart.points[index].x / chartWidth) * 100}%` }}
              >
                {month.short.slice(0, 1)}
              </span>
            ))}
          </div>
        </div>

        <p className="rtl-details" id={detailsId} aria-live="polite">
          <strong>{activeEntry.month}</strong>
          <span>{activeEntry.average.toFixed(1)} average</span>
          <span>{activeEntry.count} ratings</span>
          <em>sample</em>
        </p>
      </div>

      <table className="rtl-sr-only">
        <caption>Sample average score figures by month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Average score</th>
            <th scope="col">Number of ratings</th>
            <th scope="col">Note</th>
          </tr>
        </thead>
        <tbody>
          {months.map((month) => (
            <tr key={month.month}>
              <th scope="row">{month.month}</th>
              <td>{month.average.toFixed(1)}</td>
              <td>{month.count}</td>
              <td>{month.note ?? "None"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
