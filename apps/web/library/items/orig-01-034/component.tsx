"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent, type KeyboardEvent, type RefObject } from "react";
import "./voice-music-waveform.css";

export type WaveformLane = {
  id: string;
  label: string;
  peaks: number[];
};

export type VoiceMusicWaveformProps = {
  lanes: WaveformLane[];
  duration?: number;
  initialRatio?: number;
  clipAt?: number;
  title?: string;
  autoSeek?: boolean;
  className?: string;
};

function useMotionPermission(rootRef: RefObject<HTMLElement | null>) {
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setAllowed(!query.matches || Boolean(rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return allowed;
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function timeText(seconds: number) {
  const whole = Math.max(0, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function LaneSvg({ lane, clipAt }: { lane: WaveformLane; clipAt: number }) {
  const count = Math.max(1, lane.peaks.length);
  const width = Math.min(1.15, 88 / count);
  return (
    <svg className="vmw-svg" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {lane.peaks.map((peak, index) => {
        const clean = clamp01(peak);
        const height = 3 + clean * 25;
        const x = ((index + 0.5) / count) * 100;
        return (
          <rect
            className={clean >= clipAt ? "vmw-bar vmw-bar-clip" : "vmw-bar"}
            key={`${lane.id}-${index}`}
            x={x - width / 2}
            y={16 - height / 2}
            width={width}
            height={height}
            rx={width / 2}
          />
        );
      })}
    </svg>
  );
}

export default function VoiceMusicWaveform({
  lanes,
  duration = 8,
  initialRatio = 0.16,
  clipAt = 0.82,
  title = "Voice and music",
  autoSeek = false,
  className = "",
}: VoiceMusicWaveformProps) {
  const rootRef = useRef<HTMLElement>(null);
  const motionAllowed = useMotionPermission(rootRef);
  const [ratio, setRatio] = useState(() => clamp01(initialRatio));
  const timersRef = useRef<number[]>([]);
  const usableLanes = useMemo(() => lanes.filter((lane) => lane.peaks.length > 1).slice(0, 2), [lanes]);
  const seconds = clamp01(ratio) * duration;
  const clippedCount = usableLanes.reduce((total, lane) => total + lane.peaks.filter((peak) => peak >= clipAt).length, 0);

  const stopAuto = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  useEffect(() => {
    if (!autoSeek || motionAllowed !== true) return undefined;
    const sequence = [0.64, 0.38, 0.82, 0.52];
    timersRef.current = sequence.map((point, index) =>
      window.setTimeout(() => setRatio(point), 560 + index * 760),
    );
    return stopAuto;
  }, [autoSeek, motionAllowed]);

  useEffect(() => stopAuto, []);

  const seekRatio = (next: number) => {
    setRatio(clamp01(next));
  };

  const seekFromPointer = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (!box.width) return;
    seekRatio((event.clientX - box.left) / box.width);
  };

  const seekFromKeys = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.shiftKey ? 2 / duration : 0.5 / duration;
    let next: number | null = null;
    if (event.key === "ArrowLeft") next = ratio - step;
    if (event.key === "ArrowRight") next = ratio + step;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = 1;
    if (event.key === "Enter" || event.key === " ") next = ratio + step;
    if (next === null) return;
    event.preventDefault();
    seekRatio(next);
  };

  if (!usableLanes.length) return null;

  return (
    <section
      ref={rootRef}
      className={`vmw ${className}`.trim()}
      data-motion={motionAllowed === false ? "still" : "move"}
      aria-label={title}
      onKeyDownCapture={stopAuto}
      onPointerDownCapture={stopAuto}
    >
      <div className="vmw-card">
        <div className="vmw-head">
          <div className="vmw-titleblock">
            <span className="vmw-kicker">Review mix</span>
            <h2 className="vmw-title">{title}</h2>
          </div>
          <div className="vmw-time" aria-hidden="true">
            <strong>{timeText(seconds)}</strong>
            <span>/ {timeText(duration)}</span>
          </div>
        </div>

        <div className="vmw-board">
          <div className="vmw-labels" aria-hidden="true">
            {usableLanes.map((lane) => (
              <span key={lane.id}>{lane.label}</span>
            ))}
          </div>
          <div className="vmw-lanes">
            {usableLanes.map((lane) => (
              <button
                aria-keyshortcuts="ArrowLeft ArrowRight Home End"
                aria-label={`Seek ${lane.label} row. Current time ${timeText(seconds)} of ${timeText(duration)}.`}
                className="vmw-lane"
                key={lane.id}
                onClick={seekFromPointer}
                onKeyDown={seekFromKeys}
                type="button"
              >
                <LaneSvg lane={lane} clipAt={clipAt} />
              </button>
            ))}
            <span className="vmw-playrail" style={{ transform: `translateX(${clamp01(ratio) * 100}%)` }}>
              <span className="vmw-playhead" />
            </span>
          </div>
        </div>

        <div className="vmw-foot">
          <span className="vmw-key"><i aria-hidden="true" /> loud peak</span>
          <span>{clippedCount} marked · click a row or use arrow keys</span>
        </div>
        <p className="vmw-sr-only" role="status">
          Playhead at {timeText(seconds)} of {timeText(duration)}.
        </p>
      </div>
    </section>
  );
}
