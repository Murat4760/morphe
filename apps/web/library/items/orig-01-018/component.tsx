"use client";

import { useEffect, useMemo, useState } from "react";

import "./caption-cue-track.css";

export type CaptionCue = {
  id?: string;
  start: number;
  end: number;
  text: string;
};

type CaptionCueTrackProps = {
  cues: CaptionCue[];
  duration?: number;
  initialTime?: number;
  autoPlay?: boolean;
  playbackRate?: number;
  title?: string;
  className?: string;
};

const READING_SPEED_LIMIT = 17;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function formatTime(value: number) {
  const totalMs = Math.max(0, Math.round(value * 1000));
  const minutes = Math.floor(totalMs / 60000);
  const remainderMs = totalMs - minutes * 60000;
  const seconds = Math.floor(remainderMs / 1000);
  const ms = remainderMs % 1000;
  const fraction = ms ? `.${String(ms).padStart(3, "0").replace(/0+$/, "")}` : "";
  return `${minutes}:${String(seconds).padStart(2, "0")}${fraction}`;
}

function cueSpeed(cue: CaptionCue) {
  const letters = cue.text.replace(/\s+/g, " ").trim().length;
  return letters / Math.max(0.1, cue.end - cue.start);
}

export default function CaptionCueTrack({
  cues,
  duration,
  initialTime = 0,
  autoPlay = false,
  playbackRate = 1,
  title = "Caption cues",
  className = "",
}: CaptionCueTrackProps) {
  const orderedCues = useMemo(
    () =>
      cues
        .filter((cue) => Number.isFinite(cue.start) && Number.isFinite(cue.end) && cue.end > cue.start && cue.text.trim())
        .map((cue, index) => ({ ...cue, id: cue.id ?? `cue-${index + 1}` }))
        .sort((a, b) => a.start - b.start),
    [cues],
  );
  const endTime = Math.max(duration ?? 0, ...orderedCues.map((cue) => cue.end), 1);
  const [time, setTime] = useState(() => clamp(initialTime, 0, endTime));
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (media.matches) setPlaying(false);
      else if (autoPlay) setPlaying(true);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [autoPlay]);

  useEffect(() => {
    if (!playing) return undefined;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const delta = Math.min(0.08, Math.max(0, (now - last) / 1000));
      last = now;
      let finished = false;
      setTime((current) => {
        const next = current + delta * playbackRate;
        if (next >= endTime) {
          finished = true;
          return endTime;
        }
        return next;
      });
      if (finished) {
        setPlaying(false);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, endTime, playbackRate]);

  const currentIndex = orderedCues.findIndex((cue) => time >= cue.start && time < cue.end);
  const currentCue = currentIndex >= 0 ? orderedCues[currentIndex] : null;
  const fastCount = orderedCues.filter((cue) => cueSpeed(cue) > READING_SPEED_LIMIT).length;

  const togglePlaying = () => {
    if (!playing && time >= endTime - 0.01) setTime(0);
    setPlaying((value) => !value);
  };

  const stepToNextCue = () => {
    const next = orderedCues.find((cue) => cue.start > time + 0.05) ?? orderedCues[0];
    if (next) setTime(next.start + 0.01);
    setPlaying(false);
  };

  const jumpToCue = (cue: CaptionCue) => {
    setTime(cue.start + 0.01);
    setPlaying(false);
  };

  if (!orderedCues.length) return null;

  return (
    <section className={`caption-cue-track ${className}`.trim()} aria-label={title}>
      <div className="caption-cue-track__header">
        <div className="caption-cue-track__heading">
          <h2>{title}</h2>
          <p>
            {formatTime(time)} / {formatTime(endTime)}
          </p>
        </div>
        <div className="caption-cue-track__controls">
          <button type="button" className="caption-cue-track__button caption-cue-track__button--primary" onClick={togglePlaying}>
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" className="caption-cue-track__button" onClick={stepToNextCue}>
            Next cue
          </button>
        </div>
      </div>

      <div className="caption-cue-track__timeline" aria-hidden="true">
        {orderedCues.map((cue, index) => {
          const fast = cueSpeed(cue) > READING_SPEED_LIMIT;
          return (
            <span
              key={cue.id}
              className={[
                "caption-cue-track__block",
                index === currentIndex ? "is-current" : "",
                fast ? "is-fast" : "",
              ].filter(Boolean).join(" ")}
              style={{
                left: `${(cue.start / endTime) * 100}%`,
                width: `${((cue.end - cue.start) / endTime) * 100}%`,
              }}
            />
          );
        })}
        <span className="caption-cue-track__playhead" style={{ left: `${(time / endTime) * 100}%` }} />
      </div>

      <ol className="caption-cue-track__list">
        {orderedCues.map((cue, index) => {
          const speed = cueSpeed(cue);
          const fast = speed > READING_SPEED_LIMIT;
          return (
            <li key={cue.id}>
              <button
                type="button"
                className="caption-cue-track__cue"
                aria-current={index === currentIndex ? "true" : undefined}
                onClick={() => jumpToCue(cue)}
              >
                <span className="caption-cue-track__range">
                  {formatTime(cue.start)}-{formatTime(cue.end)}
                </span>
                <span className="caption-cue-track__text">{cue.text}</span>
                {fast ? (
                  <span className="caption-cue-track__speed" title={`${speed.toFixed(1)} characters a second`}>
                    Fast
                  </span>
                ) : (
                  <span className="caption-cue-track__speed caption-cue-track__speed--ok">OK</span>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      <p className="caption-cue-track__status" role="status">
        {currentCue ? `Current caption: ${currentCue.text}` : "No caption is active."}
        {fastCount ? ` ${fastCount} cue${fastCount === 1 ? "" : "s"} above 17 characters a second.` : ""}
      </p>
    </section>
  );
}
