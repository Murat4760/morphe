"use client";

import { useId, useMemo, useState, type CSSProperties } from "react";

import "./interval-frame-grid.css";

export type IntervalFrame = {
  time: number;
  src: string;
  alt: string;
  width: number;
  height: number;
};

type IntervalFrameGridProps = {
  frames: IntervalFrame[];
  title?: string;
  intervals?: number[];
  interval?: number;
  defaultInterval?: number;
  onIntervalChange?: (interval: number) => void;
  coverTime?: number;
  defaultCoverTime?: number;
  onCoverTimeChange?: (time: number) => void;
  className?: string;
};

function formatTimecode(seconds: number) {
  const whole = Math.max(0, Math.round(seconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const rest = whole % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(rest).padStart(2, "0");
  return hours ? `${String(hours).padStart(2, "0")}:${mm}:${ss}` : `${mm}:${ss}`;
}

function positiveUnique(values: number[]) {
  return [...new Set(values.filter((value) => Number.isFinite(value) && value > 0))].sort((a, b) => a - b);
}

export default function IntervalFrameGrid({
  frames,
  title = "Frame grid",
  intervals = [1, 2, 4],
  interval,
  defaultInterval = 2,
  onIntervalChange,
  coverTime,
  defaultCoverTime,
  onCoverTimeChange,
  className = "",
}: IntervalFrameGridProps) {
  const id = useId();
  const options = useMemo(() => positiveUnique(intervals), [intervals]);
  const [innerInterval, setInnerInterval] = useState(defaultInterval);
  const [innerCoverTime, setInnerCoverTime] = useState(defaultCoverTime ?? frames[0]?.time ?? 0);
  const activeInterval = interval ?? innerInterval;
  const chosenCoverTime = coverTime ?? innerCoverTime;

  const sortedFrames = useMemo(
    () => [...frames].filter((frame) => Number.isFinite(frame.time)).sort((a, b) => a.time - b.time),
    [frames],
  );

  const visibleFrames = useMemo(() => {
    const step = Math.round(activeInterval * 1000);
    if (!step) return sortedFrames;
    const sampled = sortedFrames.filter((frame) => Math.round(frame.time * 1000) % step === 0);
    return sampled.length ? sampled : sortedFrames;
  }, [activeInterval, sortedFrames]);

  const effectiveCoverTime = visibleFrames.some((frame) => frame.time === chosenCoverTime)
    ? chosenCoverTime
    : visibleFrames[0]?.time;

  const setIntervalValue = (next: number) => {
    if (interval === undefined) setInnerInterval(next);
    onIntervalChange?.(next);
  };

  const setCoverValue = (next: number) => {
    if (coverTime === undefined) setInnerCoverTime(next);
    onCoverTimeChange?.(next);
  };

  const desiredColumns = 3;
  const columns = Math.max(1, Math.min(desiredColumns, visibleFrames.length || desiredColumns));
  const gridStyle = { "--interval-columns": String(columns) } as CSSProperties;

  return (
    <section className={`interval-frame-grid ${className}`.trim()} aria-labelledby={`${id}-title`}>
      <div className="interval-frame-grid__head">
        <div className="interval-frame-grid__heading">
          <h2 id={`${id}-title`}>{title}</h2>
          <p role="status">
            {effectiveCoverTime === undefined ? "No cover" : `Cover ${formatTimecode(effectiveCoverTime)}`}
          </p>
        </div>
        <fieldset className="interval-frame-grid__intervals">
          <legend>Sample interval</legend>
          <div className="interval-frame-grid__interval-options">
            {options.map((option) => (
              <label key={option} className="interval-frame-grid__interval-option">
                <input
                  type="radio"
                  name={`${id}-interval`}
                  checked={activeInterval === option}
                  onChange={() => setIntervalValue(option)}
                  aria-label={`Sample every ${option} second${option === 1 ? "" : "s"}`}
                />
                <span aria-hidden="true">{option} s</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {visibleFrames.length ? (
        <div className="interval-frame-grid__grid" style={gridStyle} data-interval={activeInterval}>
          {visibleFrames.map((frame, index) => {
            const label = formatTimecode(frame.time);
            const selected = effectiveCoverTime === frame.time;
            return (
              <label
                key={`${activeInterval}-${frame.time}-${frame.src}`}
                className="interval-frame-grid__choice"
                style={{ "--frame-order": String(index) } as CSSProperties}
              >
                <input
                  type="radio"
                  name={`${id}-cover`}
                  checked={selected}
                  onChange={() => setCoverValue(frame.time)}
                  aria-label={`Choose cover frame at ${label}`}
                />
                <span className="interval-frame-grid__thumb">
                  <img src={frame.src} alt={frame.alt} width={frame.width} height={frame.height} decoding="async" />
                  <span className="interval-frame-grid__time">{label}</span>
                  {selected && <span className="interval-frame-grid__cover">Cover</span>}
                </span>
              </label>
            );
          })}
        </div>
      ) : (
        <p className="interval-frame-grid__empty">No frames supplied.</p>
      )}
    </section>
  );
}
