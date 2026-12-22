"use client";

import { useState } from "react";

import "./grade-before-after-hold.css";

type GradeBeforeAfterHoldProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  timecode: string;
  gradeName: string;
  gradeFilter?: string;
  held?: boolean;
  defaultHeld?: boolean;
  onHeldChange?: (held: boolean) => void;
  split?: boolean;
  defaultSplit?: boolean;
  onSplitChange?: (split: boolean) => void;
  className?: string;
};

export default function GradeBeforeAfterHold({
  src,
  alt,
  width,
  height,
  timecode,
  gradeName,
  gradeFilter = "saturate(1.18) contrast(1.12) sepia(0.16) brightness(0.92)",
  held,
  defaultHeld = false,
  onHeldChange,
  split,
  defaultSplit = false,
  onSplitChange,
  className = "",
}: GradeBeforeAfterHoldProps) {
  const [internalHeld, setInternalHeld] = useState(defaultHeld);
  const [internalSplit, setInternalSplit] = useState(defaultSplit);
  const isHeld = held ?? internalHeld;
  const isSplit = split ?? internalSplit;

  const setHeld = (next: boolean) => {
    if (held === undefined) setInternalHeld(next);
    onHeldChange?.(next);
  };

  const setSplit = (next: boolean) => {
    if (split === undefined) setInternalSplit(next);
    onSplitChange?.(next);
  };

  return (
    <div className={`grade-hold ${className}`.trim()} data-held={isHeld ? "true" : "false"} data-split={isSplit ? "true" : "false"}>
      <div className="grade-hold__stage">
        <button
          type="button"
          className="grade-hold__frame"
          aria-pressed={isHeld}
          aria-label="Hold for before. Release to return to the grade. While held, the frame is ungraded."
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            setHeld(true);
          }}
          onPointerUp={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
            setHeld(false);
          }}
          onPointerCancel={() => setHeld(false)}
          onLostPointerCapture={() => setHeld(false)}
          onKeyDown={(event) => {
            if (event.key !== " " || event.repeat) return;
            event.preventDefault();
            setHeld(true);
          }}
          onKeyUp={(event) => {
            if (event.key !== " ") return;
            event.preventDefault();
            setHeld(false);
          }}
          onBlur={() => setHeld(false)}
          onContextMenu={(event) => event.preventDefault()}
        >
          <img className="grade-hold__image grade-hold__image--before" src={src} alt={alt} width={width} height={height} />
          <img
            className="grade-hold__image grade-hold__image--graded"
            src={src}
            alt=""
            width={width}
            height={height}
            style={{ filter: gradeFilter }}
            aria-hidden="true"
          />
          <span className="grade-hold__divider" aria-hidden="true" />
          <span className="grade-hold__state">{isHeld ? "Ungraded" : "Hold for before"}</span>
        </button>
        <span className="grade-hold__meta">
          <span className="grade-hold__timecode">{timecode}</span>
          <span className="grade-hold__grade">{gradeName}</span>
        </span>
        {isSplit && !isHeld && (
          <>
            <span className="grade-hold__side grade-hold__side--before">Before</span>
            <span className="grade-hold__side grade-hold__side--after">After</span>
          </>
        )}
        <button
          type="button"
          className="grade-hold__split"
          aria-pressed={isSplit}
          onClick={() => setSplit(!isSplit)}
        >
          Split
        </button>
      </div>
    </div>
  );
}
