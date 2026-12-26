"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import "./poster-stack-heading.css";

type PosterStackHeadingProps = {
  lines: string[];
  as?: "h1" | "h2" | "h3";
  minFontSize?: number;
  className?: string;
};

type LineFit = {
  fontSize: number;
  wraps: boolean;
};

const probeFontSize = 100;

function sameFits(first: LineFit[], second: LineFit[]) {
  return (
    first.length === second.length &&
    first.every((fit, index) => fit.wraps === second[index]?.wraps && Math.abs(fit.fontSize - second[index]?.fontSize) < 0.05)
  );
}

export default function PosterStackHeading({
  lines,
  as: Heading = "h2",
  minFontSize = 14,
  className = "",
}: PosterStackHeadingProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const measureRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const lineRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const visibleLines = useMemo(() => lines.map((line) => line.trim()).filter(Boolean).slice(0, 4), [lines]);
  const lineKey = visibleLines.join("\n");
  const [fits, setFits] = useState<LineFit[]>([]);

  const measure = useCallback(() => {
    const next = visibleLines.map((line, index) => {
      const lineElement = lineRefs.current[index];
      const measureElement = measureRefs.current[index];
      if (!lineElement || !measureElement) return { fontSize: minFontSize, wraps: true };

      const available = lineElement.clientWidth;
      const natural = measureElement.getBoundingClientRect().width;
      if (!available || !natural) return { fontSize: minFontSize, wraps: true };

      const fitted = (available / natural) * probeFontSize * 0.985;
      const wraps = fitted < minFontSize;
      return {
        fontSize: wraps ? minFontSize : fitted,
        wraps,
      };
    });

    setFits((current) => (sameFits(current, next) ? current : next));
  }, [lineKey, minFontSize, visibleLines]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let cancelled = false;
    const run = () => {
      if (!cancelled) measure();
    };
    const observer = new ResizeObserver(run);
    observer.observe(root);
    run();
    document.fonts?.ready.then(run).catch(() => undefined);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [measure]);

  if (!visibleLines.length) {
    return (
      <div ref={rootRef} className={`psh ${className}`.trim()} data-ready="false">
        <div className="psh-frame psh-empty">No heading lines are available.</div>
      </div>
    );
  }

  const ready = fits.length === visibleLines.length;

  return (
    <div ref={rootRef} className={`psh ${className}`.trim()} data-ready={ready}>
      <div className="psh-frame">
        <Heading className="psh-heading">
          {visibleLines.map((line, index) => {
            const fit = fits[index] ?? { fontSize: minFontSize, wraps: true };
            return (
              <span
                className="psh-line"
                data-index={index}
                key={`${line}-${index}`}
                ref={(element) => {
                  lineRefs.current[index] = element;
                }}
                style={{
                  fontSize: `${fit.fontSize}px`,
                  whiteSpace: fit.wraps ? "normal" : "nowrap",
                }}
              >
                <span
                  aria-hidden="true"
                  className="psh-measure"
                  ref={(element) => {
                    measureRefs.current[index] = element;
                  }}
                >
                  {line}
                </span>
                <span className="psh-text">{line}</span>
              </span>
            );
          })}
        </Heading>
      </div>
    </div>
  );
}
