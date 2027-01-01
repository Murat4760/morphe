"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import "./component.css";

export type ReelSlide = {
  src: string;
  alt: string;
  caption: string;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);
  return reduced;
}

export default function SlideReelViewer({ slides }: { slides: ReelSlide[] }) {
  const rootRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const reduced = useStandaloneReducedMotion(rootRef);
  const [index, setIndex] = useState(0);
  const [userStepped, setUserStepped] = useState(false);
  const count = slides.length;
  const current = slides[index];
  const rotation = -(index * 360) / count;

  const step = (direction: number, manual = true) => {
    if (manual) setUserStepped(true);
    setIndex((value) => (value + direction + count) % count);
  };

  useEffect(() => {
    if (reduced || userStepped || count < 2) return undefined;
    let moves = 0;
    const passLength = Math.min(count - 1, 5);
    const interval = window.setInterval(() => {
      moves += 1;
      step(1, false);
      if (moves >= passLength) window.clearInterval(interval);
    }, 850);
    return () => window.clearInterval(interval);
  }, [reduced, userStepped, count]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      step(1);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      step(-1);
    }
  };

  return (
    <section
      ref={rootRef}
      className={`slide-reel-card shelf${reduced ? " is-reduced" : ""}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-labelledby={titleId}
    >
      <div className="slide-reel-head">
        <h2 id={titleId} className="slide-reel-title">Table slides</h2>
        <p className="slide-reel-count" aria-live="polite">{index + 1} of {count}</p>
      </div>
      <div className="slide-reel-stage">
        <figure className="slide-reel-viewer" aria-live="polite">
          <img key={current.src} src={current.src} alt={current.alt} draggable="false" />
          <span key={index} className="slide-reel-shutter" aria-hidden="true" />
        </figure>
        <button
          type="button"
          className="slide-reel-reel"
          style={{ transform: `rotate(${rotation}deg)` }}
          onClick={() => step(1)}
          aria-label="Advance slide reel"
        >
          {slides.map((slide, slideIndex) => {
            const angle = (slideIndex * 360) / count;
            return (
              <span
                key={slide.src}
                className={`slide-reel-window${slideIndex === index ? " is-active" : ""}`}
                style={{ transform: `rotate(${angle}deg) translateY(-11.6cqw) rotate(${-angle}deg)` }}
                aria-hidden="true"
              >
                <img src={slide.src} alt="" draggable="false" />
              </span>
            );
          })}
          <span className="slide-reel-hub" aria-hidden="true" />
        </button>
      </div>
      <div className="slide-reel-controls">
        <button type="button" className="slide-reel-step" onClick={() => step(-1)}>Back</button>
        <p className="slide-reel-caption">{current.caption}</p>
        <button type="button" className="slide-reel-step" onClick={() => step(1)}>Next</button>
      </div>
    </section>
  );
}
