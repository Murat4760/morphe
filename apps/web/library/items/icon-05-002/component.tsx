"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from "react";
import { doodlePaths } from "./doodle-data";
import "./autumn-harvest-doodles.css";

export const autumnDoodleNames = [
  "pumpkin",
  "jack-o-lantern",
  "witch-hat",
  "ghost",
  "bat",
  "spider",
  "maple-leaf",
  "falling-leaves",
  "autumn-tree",
  "pumpkin-pie",
] as const;

export type AutumnDoodleName = (typeof autumnDoodleNames)[number];

export type AutumnHarvestDoodlesProps = {
  icons?: AutumnDoodleName[];
  className?: string;
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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

export default function AutumnHarvestDoodles({
  icons = [...autumnDoodleNames],
  className = "",
}: AutumnHarvestDoodlesProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const reduced = useStandaloneReducedMotion(rootRef);
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const motion = reduced === true ? "still" : visible ? "full" : "paused";

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const pause = motion !== "full";
    for (const svg of root.querySelectorAll<SVGSVGElement>("svg")) {
      if (pause) svg.pauseAnimations();
      else svg.unpauseAnimations();
    }
  }, [motion]);

  return (
    <div aria-hidden="true" className={`ahd ${className}`.trim()} data-motion={motion} ref={rootRef}>
      <div className="ahd-grid">
        {icons.map((name, iconIndex) => {
          const filterId = `${id}-${name}-boil`;
          const iconStyle = { "--ahd-icon-stagger": `${iconIndex * 0.11}s` } as CSSProperties;
          return (
            <svg className="ahd-icon" key={name} style={iconStyle} viewBox="0 0 48 48">
              <defs>
                <filter height="160%" id={filterId} width="160%" x="-30%" y="-30%">
                  <feTurbulence baseFrequency="0.055" numOctaves="2" result="noise" seed="1" type="fractalNoise">
                    <animate attributeName="seed" calcMode="discrete" dur="0.86s" repeatCount="indefinite" values="1;2;3;4;5;6" />
                  </feTurbulence>
                  <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </defs>
              <g filter={`url(#${filterId})`}>
                {doodlePaths[name].map((path, pathIndex) => {
                  const pathStyle = {
                    "--ahd-path-delay": path.delay,
                    "--ahd-path-duration": path.duration,
                  } as CSSProperties;
                  return <path d={path.d} key={pathIndex} pathLength={1} style={pathStyle} />;
                })}
              </g>
            </svg>
          );
        })}
      </div>
    </div>
  );
}
