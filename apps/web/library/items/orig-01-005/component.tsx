"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import "./promo-timeline.css";

export type TimelineFrame = {
  src: string;
  alt?: string;
};

export type TimelineChapter = {
  time: number;
  label: string;
};

type PromoTimelineScrubberProps = {
  frames: TimelineFrame[];
  chapters: TimelineChapter[];
  duration?: number;
  frameRate?: number;
  title?: string;
  autoDemo?: boolean;
  className?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const pad = (value: number) => String(value).padStart(2, "0");

function timecodeFor(frame: number, frameRate: number) {
  const wholeFrames = Math.max(0, Math.round(frame));
  const totalSeconds = Math.floor(wholeFrames / frameRate);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const frames = wholeFrames % frameRate;
  return `${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

export default function PromoTimelineScrubber({
  frames,
  chapters,
  duration = 12,
  frameRate = 24,
  title = "Promo timeline",
  autoDemo = false,
  className = "",
}: PromoTimelineScrubberProps) {
  const safeDuration = Math.max(0.1, duration);
  const safeFrameRate = Math.max(1, Math.round(frameRate));
  const totalFrames = Math.max(1, Math.round(safeDuration * safeFrameRate));
  const [frame, setFrame] = useState(0);
  const frameRef = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const interruptedRef = useRef(false);
  const timecode = timecodeFor(frame, safeFrameRate);

  const updateFrame = useCallback(
    (nextFrame: number) => {
      const next = clamp(Math.round(nextFrame), 0, totalFrames);
      frameRef.current = next;
      setFrame((current) => (current === next ? current : next));
    },
    [totalFrames],
  );

  useEffect(() => {
    if (!autoDemo) return undefined;
    interruptedRef.current = false;
    let raf = 0;
    const target = Math.round(totalFrames * 0.48);
    const run = (startedAt: number) => {
      const tick = (now: number) => {
        raf = 0;
        if (interruptedRef.current) return;
        const progress = clamp((now - startedAt) / 3300, 0, 1);
        updateFrame(target * progress);
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => run(performance.now()), 520);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [autoDemo, totalFrames, updateFrame]);

  const frameFromPointer = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return frameRef.current;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return frameRef.current;
    return clamp(((clientX - rect.left) / rect.width) * totalFrames, 0, totalFrames);
  };

  const interruptDemo = () => {
    interruptedRef.current = true;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus();
    interruptDemo();
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFrame(frameFromPointer(event.clientX));
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    event.preventDefault();
    updateFrame(frameFromPointer(event.clientX));
  };

  const finishPointer = (event: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? safeFrameRate : 1;
    let next: number | null = null;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = frameRef.current - step;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = frameRef.current + step;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = totalFrames;
    if (next === null) return;
    event.preventDefault();
    interruptDemo();
    updateFrame(next);
  };

  const percent = (frame / totalFrames) * 100;
  const visibleFrames = frames.length ? frames : [];

  return (
    <section className={`mo-timeline ${className}`} aria-label={title}>
      <div className="mo-timeline-inner">
        <div className="mo-timeline-head">
          <div>
            <p className="mo-timeline-kicker">Restaurant promo</p>
            <h2 className="mo-timeline-title">{title}</h2>
          </div>
          <output className="mo-timeline-readout" aria-label="Playhead timecode">
            {timecode}
          </output>
        </div>

        <div
          ref={trackRef}
          className="mo-timeline-track"
          role="slider"
          tabIndex={0}
          aria-label="Promo timeline playhead"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={totalFrames}
          aria-valuenow={frame}
          aria-valuetext={timecode}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishPointer}
          onPointerCancel={finishPointer}
          onKeyDown={onKeyDown}
        >
          <div className="mo-timeline-strip" aria-hidden="true">
            {visibleFrames.map((image, index) => (
              <img
                key={`${image.src}-${index}`}
                src={image.src}
                alt=""
                width={1200}
                height={900}
                draggable={false}
                className="mo-timeline-image"
              />
            ))}
          </div>
          <div className="mo-timeline-progress" style={{ width: `${percent}%` }} aria-hidden="true" />
          {chapters.map((chapter) => {
            const chapterFrame = clamp((chapter.time / safeDuration) * totalFrames, 0, totalFrames);
            return (
              <span
                key={chapter.label}
                className="mo-timeline-marker"
                style={{ left: `${(chapterFrame / totalFrames) * 100}%` }}
                aria-hidden="true"
              />
            );
          })}
          <span className="mo-timeline-playhead" style={{ left: `${percent}%` }} aria-hidden="true" />
        </div>

        <div className="mo-timeline-chapters" aria-label="Timeline chapters">
          {chapters.map((chapter) => (
            <div key={chapter.label} className="mo-timeline-chapter">
              <span className="mo-timeline-dot" aria-hidden="true" />
              <span>{chapter.label}</span>
              <span className="mo-timeline-chapter-time">{timecodeFor((chapter.time / safeDuration) * totalFrames, safeFrameRate).slice(0, 5)}</span>
            </div>
          ))}
        </div>

        <p className="mo-timeline-help">Drag or use arrows. Shift jumps one second.</p>
      </div>
    </section>
  );
}
