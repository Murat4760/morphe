"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import "./pencilled-menu-correction.css";

type PencilledMenuCorrectionProps = {
  course?: string;
  dish: string;
  before: string;
  oldWord: string;
  newWord: string;
  after: string;
  price?: string;
  note?: string;
  className?: string;
};

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useIsomorphicLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(media.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function PencilledMenuCorrection({
  course = "Main course",
  dish,
  before,
  oldWord,
  newWord,
  after,
  price,
  note,
  className = "",
}: PencilledMenuCorrectionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  return (
    <section
      ref={rootRef}
      className={`pmc ${className}`.trim()}
      aria-label="Corrected menu item"
      data-motion={reduced === false ? "full" : "reduced"}
    >
      <article className="pmc-card">
        <div className="pmc-topline">
          <p>{course}</p>
          {price && <p>{price}</p>}
        </div>
        <h2>{dish}</h2>
        <p className="pmc-line" aria-hidden="true">
          {before}{" "}
          <span className="pmc-correction">
            <ins>{newWord}</ins>
            <del>
              <span>{oldWord}</span>
              <svg viewBox="0 0 100 20" preserveAspectRatio="none" focusable="false" aria-hidden="true">
                <path className="pmc-stroke pmc-stroke-one" pathLength={100} d="M4 12 C 25 8, 54 15, 96 9" />
                <path className="pmc-stroke pmc-stroke-two" pathLength={100} d="M6 14 C 31 11, 59 16, 94 11" />
              </svg>
            </del>
          </span>{" "}
          {after}
        </p>
        <p className="pmc-sr-only">Now with {newWord}, was with {oldWord}.</p>
        {note && <p className="pmc-note">{note}</p>}
      </article>
    </section>
  );
}
