"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import "./returning-guest-dots.css";

type ReturningGuestDotsProps = {
  returned?: number;
  total?: number;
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

export default function ReturningGuestDots({
  returned = 38,
  total = 100,
  className = "",
}: ReturningGuestDotsProps) {
  const rootRef = useRef<HTMLElement>(null);
  const labelId = useId().replace(/:/g, "");
  const reduced = useStandaloneReducedMotion(rootRef);
  const safeTotal = Math.max(1, Math.min(100, Math.round(total)));
  const safeReturned = Math.max(0, Math.min(safeTotal, Math.round(returned)));
  const sentence = `${safeReturned} of ${safeTotal} sample guests came again within a year.`;

  return (
    <section
      ref={rootRef}
      className={`rgd ${className}`.trim()}
      aria-labelledby={`${labelId}-caption`}
      data-motion={reduced === false ? "full" : "reduced"}
    >
      <div className="rgd-card">
        <div className="rgd-chart" role="img" aria-label={sentence}>
          {Array.from({ length: safeTotal }, (_, index) => {
            const row = Math.floor(index / 10);
            const column = index % 10;
            const filled = index < safeReturned;
            return (
              <span
                aria-hidden="true"
                className="rgd-dot"
                data-filled={filled}
                key={index}
                style={{ "--rgd-delay": `${(row + column) * 46}ms` } as CSSProperties}
              />
            );
          })}
        </div>
        <div className="rgd-copy">
          <p className="rgd-caption" id={`${labelId}-caption`}>Guest return sample</p>
          <p className="rgd-sentence" aria-hidden="true">{sentence}</p>
          <p className="rgd-note">A count in plain words, not a forecast.</p>
        </div>
      </div>
    </section>
  );
}
