"use client";

import "./assets";
import type {} from "./LICENSE-oreo.md";
import { useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from "react";
import { doodleArtwork, doodleNames, type DoodleName } from "./artwork";
import "./winter-holiday-doodles.css";

export type { DoodleName } from "./artwork";

type WinterDoodleIconProps = {
  name: DoodleName;
  className?: string;
  title?: string;
};

type WinterHolidayDoodlesProps = {
  className?: string;
  iconClassName?: string;
  icons?: DoodleName[];
};

function useStandaloneReducedMotion<T extends Element>(rootRef: RefObject<T | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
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

export function WinterDoodleIcon({ name, className = "", title }: WinterDoodleIconProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const reduced = useStandaloneReducedMotion(svgRef);
  const [onScreen, setOnScreen] = useState(false);
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const filterId = `whd-boil-${name}-${rawId}`;
  const titleId = `whd-title-${name}-${rawId}`;
  const animated = onScreen && reduced === false;

  useEffect(() => {
    const node = svgRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setOnScreen(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setOnScreen(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svgRef}
      className={`whd-icon${animated ? " whd-icon-motion" : ""}${className ? ` ${className}` : ""}`}
      width="96"
      height="96"
      viewBox="0 0 48 48"
      role={title ? "img" : undefined}
      aria-labelledby={title ? titleId : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="2" seed="1" result="noise">
          {animated ? (
            <animate attributeName="seed" values="1;2;3;4;5;6" dur="0.86s" repeatCount="indefinite" calcMode="discrete" />
          ) : null}
        </feTurbulence>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <g filter={animated ? `url(#${filterId})` : undefined}>
        <rect width="48" height="48" fill="none" />
        {doodleArtwork[name].map((path) => (
          <path
            key={path.d}
            pathLength={1}
            style={{ animationDuration: path.duration, animationDelay: path.delay } as CSSProperties}
            d={path.d}
          />
        ))}
      </g>
    </svg>
  );
}

export default function WinterHolidayDoodles({ className = "", iconClassName = "", icons = doodleNames }: WinterHolidayDoodlesProps) {
  return (
    <span className={`whd-set${className ? ` ${className}` : ""}`}>
      {icons.map((name) => (
        <WinterDoodleIcon key={name} name={name} className={iconClassName} />
      ))}
    </span>
  );
}
