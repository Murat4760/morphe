"use client";

import { useEffect, useId, useRef, useState, type RefObject } from "react";

import "./stencil-crate-heading.css";

type StencilCrateHeadingProps = {
  text: string;
  note?: string;
  duration?: number;
  className?: string;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const bridgePositions = [11, 24, 39, 55, 71, 86];

export default function StencilCrateHeading({
  text,
  note,
  duration = 1350,
  className = "",
}: StencilCrateHeadingProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const maskId = `sch-mask-${instance}`;
  const clipId = `sch-clip-${instance}`;
  const roughId = `sch-rough-${instance}`;
  const softId = `sch-soft-${instance}`;
  const cleanText = text.trim() || "Menu note";
  const paintDuration = Math.max(500, duration);

  return (
    <section ref={rootRef} className={`sch ${className}`.trim()} aria-label={cleanText}>
      <div className="sch__board">
        {reduced !== null && (
          <svg
            className="sch__svg"
            viewBox="0 0 640 172"
            role="img"
            aria-label={cleanText}
            data-motion={reduced ? "still" : "paint"}
          >
            <defs>
              <filter id={roughId} x="-8%" y="-24%" width="116%" height="148%">
                <feTurbulence type="fractalNoise" baseFrequency="0.74" numOctaves="2" seed="14" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.1" xChannelSelector="R" yChannelSelector="G" />
              </filter>
              <filter id={softId} x="-12%" y="-32%" width="124%" height="164%">
                <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="8" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" xChannelSelector="R" yChannelSelector="G" result="spread" />
                <feGaussianBlur in="spread" stdDeviation="2.5" />
              </filter>
              <mask id={maskId}>
                <rect x="0" y="0" width="640" height="172" fill="white" />
                {bridgePositions.map((position, index) => (
                  <rect
                    key={position}
                    x={(position / 100) * 640 - (index % 2 ? 3 : 4)}
                    y="34"
                    width={index % 2 ? 6 : 8}
                    height="108"
                    rx="2"
                    fill="black"
                  />
                ))}
                <rect x="138" y="78" width="27" height="6" rx="3" fill="black" />
                <rect x="444" y="86" width="31" height="6" rx="3" fill="black" />
              </mask>
              <clipPath id={clipId}>
                <rect x="0" y="0" width={reduced ? 640 : 0} height="172">
                  {!reduced && (
                    <animate
                      attributeName="width"
                      values="0;640"
                      keyTimes="0;1"
                      calcMode="spline"
                      keySplines="0.22 0.82 0.32 1"
                      dur={`${paintDuration}ms`}
                      begin="120ms"
                      fill="freeze"
                    />
                  )}
                </rect>
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
              <text
                className="sch__spray"
                x="320"
                y="111"
                textAnchor="middle"
                textLength="560"
                lengthAdjust="spacingAndGlyphs"
                filter={`url(#${softId})`}
              >
                {cleanText}
              </text>
              <text
                className="sch__paint"
                x="320"
                y="111"
                textAnchor="middle"
                textLength="560"
                lengthAdjust="spacingAndGlyphs"
                filter={`url(#${roughId})`}
              >
                {cleanText}
              </text>
            </g>
          </svg>
        )}
        <h2 className="sch__realtext">{cleanText}</h2>
        {note && <p className="sch__note">{note}</p>}
      </div>
    </section>
  );
}
