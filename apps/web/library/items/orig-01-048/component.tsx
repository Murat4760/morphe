"use client";

import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";

import "./story-quotes.css";

export type StoryQuote = {
  id: string;
  quote: string;
  name: string;
  detail: string;
  image?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
};

type StoryQuotesProps = {
  quotes: StoryQuote[];
  title?: string;
  durationMs?: number;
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

export default function StoryQuotes({
  quotes,
  title = "Guest quotes",
  durationMs = 5200,
  className = "",
}: StoryQuotesProps) {
  const rootRef = useRef<HTMLElement>(null);
  const labelId = useId();
  const reduced = useStandaloneReducedMotion(rootRef);
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [manualPaused, setManualPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const progressRef = useRef(0);
  const shownProgressRef = useRef(0);
  const holdingRef = useRef(false);
  const holdStartedRef = useRef(0);
  const longHoldRef = useRef(false);

  const count = quotes.length;
  const currentIndex = count ? index % count : 0;
  const current = count ? quotes[currentIndex] : null;
  const paused = manualPaused || held || keyboardFocus || pageHidden;

  const resetProgress = () => {
    progressRef.current = 0;
    shownProgressRef.current = 0;
    setProgress(0);
  };

  const goTo = (step: number) => {
    if (!count) return;
    resetProgress();
    setIndex((value) => (value + step + count) % count);
  };

  useEffect(() => {
    if (!count) return;
    setIndex((value) => value % count);
  }, [count]);

  useEffect(() => {
    const updateVisibility = () => setPageHidden(document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!count || reduced !== false || paused) return undefined;
    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const elapsed = Math.min(80, now - last);
      last = now;
      const next = progressRef.current + elapsed / Math.max(1, durationMs);
      if (next >= 1) {
        progressRef.current = 0;
        shownProgressRef.current = 0;
        setProgress(0);
        setIndex((value) => (value + 1) % count);
        frame = requestAnimationFrame(tick);
        return;
      }
      progressRef.current = next;
      const shown = Math.round(next * 200) / 200;
      if (Math.abs(shown - shownProgressRef.current) >= 0.005) {
        shownProgressRef.current = shown;
        setProgress(shown);
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [count, durationMs, paused, reduced, currentIndex]);

  const beginHold = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    holdingRef.current = true;
    longHoldRef.current = false;
    holdStartedRef.current = performance.now();
    setHeld(true);
  };

  const endHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    longHoldRef.current = performance.now() - holdStartedRef.current >= 420;
    setHeld(false);
  };

  const cancelHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    longHoldRef.current = false;
    setHeld(false);
  };

  const stepFromZone = (step: number) => {
    if (longHoldRef.current) {
      longHoldRef.current = false;
      return;
    }
    goTo(step);
  };

  if (!current) {
    return (
      <section ref={rootRef} className={`story-quotes ${className}`.trim()} aria-labelledby={labelId}>
        <h2 id={labelId}>{title}</h2>
        <p className="story-quotes__empty">No quotes yet.</p>
      </section>
    );
  }

  return (
    <section
      ref={rootRef}
      className={`story-quotes ${className}`.trim()}
      aria-labelledby={labelId}
      data-motion={reduced === false ? "full" : "reduced"}
      data-paused={paused ? "true" : "false"}
      onFocus={(event) => {
        if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) setKeyboardFocus(true);
      }}
      onBlur={(event) => {
        const nextFocus = event.relatedTarget;
        if (!(nextFocus instanceof Node && event.currentTarget.contains(nextFocus))) setKeyboardFocus(false);
      }}
    >
      <h2 id={labelId} className="story-quotes__title">
        {title}
      </h2>

      <div className="story-quotes__segments" aria-hidden="true">
        {quotes.map((quote, quoteIndex) => {
          const fill = reduced === true
            ? quoteIndex <= currentIndex ? 1 : 0
            : quoteIndex < currentIndex
              ? 1
              : quoteIndex === currentIndex
                ? progress
                : 0;
          return (
            <span className="story-quotes__segment" key={quote.id}>
              <span style={{ transform: `scaleX(${fill})` }} />
            </span>
          );
        })}
      </div>

      <button
        type="button"
        className="story-quotes__zone story-quotes__zone--left"
        aria-label="Previous quote"
        onPointerDown={beginHold}
        onPointerUp={endHold}
        onPointerCancel={cancelHold}
        onClick={() => stepFromZone(-1)}
      >
        <span aria-hidden="true">‹</span>
      </button>
      <button
        type="button"
        className="story-quotes__zone story-quotes__zone--right"
        aria-label="Next quote"
        onPointerDown={beginHold}
        onPointerUp={endHold}
        onPointerCancel={cancelHold}
        onClick={() => stepFromZone(1)}
      >
        <span aria-hidden="true">›</span>
      </button>

      <figure
        className="story-quotes__figure"
        aria-live="polite"
        onPointerDown={beginHold}
        onPointerUp={endHold}
        onPointerCancel={cancelHold}
      >
        <div className="story-quotes__copy" key={current.id}>
          <blockquote>
            <p>“{current.quote}”</p>
          </blockquote>
          <figcaption>
            {current.image && (
              <img src={current.image.src} alt={current.image.alt} width={current.image.width} height={current.image.height} />
            )}
            <span>
              <strong>{current.name}</strong>
              <small>{current.detail}</small>
            </span>
          </figcaption>
        </div>
      </figure>

      <div className="story-quotes__controls">
        <span className="story-quotes__counter">
          {currentIndex + 1} / {count}
        </span>
        <button
          type="button"
          className="story-quotes__pause"
          aria-label={manualPaused ? "Play quote rotation" : "Pause quote rotation"}
          aria-pressed={manualPaused}
          onClick={() => setManualPaused((value) => !value)}
        >
          {manualPaused ? "Play" : "Pause"}
        </button>
      </div>
      <span className="story-quotes__sr" role="status" aria-live="polite">
        {reduced === true ? "Quote rotation automatic advance off" : paused ? "Quote rotation paused" : "Quote rotation playing"}
      </span>
    </section>
  );
}
