"use client";

import { useEffect, useId, useRef, useState, type SVGProps } from "react";

type DoodleIconProps = SVGProps<SVGSVGElement> & {
  animated?: boolean;
};

function useDoodleMotion(animated: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !ref.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return { ref, moving: animated && reduced !== true };
}

export default function LeafIcon({ animated = true, ...props }: DoodleIconProps) {
  const boilId = useId().replace(/:/g, "");
  const { ref, moving } = useDoodleMotion(animated);

  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 48 48" aria-hidden="true" className="gtd-icon" {...props}>
      <filter id={boilId} x="-30%" y="-30%" width="160%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency="0.055" numOctaves="2" seed="1" result="noise">
      {moving && <animate attributeName="seed" values="1;2;3;4;5;6" dur="0.86s" repeatCount="indefinite" calcMode="discrete"/>}
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <g filter={`url(#${boilId})`}>
      <rect width="48" height="48" fill="none"/>
      <path pathLength="1" style={{ animationDuration: "0.57s", animationDelay: "0.00s" }} d="M 37 11 C 37.8 21.5, 35.5 30, 28.5 33.5 C 22 36.5, 15.5 33.4, 13.5 27.5 C 20 17.6, 27.5 12.4, 37 11 Z"/>
      <path pathLength="1" style={{ animationDuration: "0.26s", animationDelay: "0.40s" }} d="M 10 38.5 C 16.5 29.5, 24.5 21, 34 14"/>
      </g>
    </svg>
  );
}
