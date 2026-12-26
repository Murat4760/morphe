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

export default function ButterflyIcon({ animated = true, ...props }: DoodleIconProps) {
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
      <path pathLength="1" style={{ animationDuration: "0.15s", animationDelay: "0.00s" }} d="M 23.8 17.2 C 23.6 23.1, 23.6 29.1, 23.7 35"/>
      <path pathLength="1" style={{ animationDuration: "0.45s", animationDelay: "0.10s" }} d="M 23.8 23.7 C 24.6 23.1, 26.8 21.6, 28.3 20.3 C 29.7 18.8, 31.3 16.4, 32.7 15.2 C 34.3 14.1, 36.3 13, 37.4 13.2 C 38.5 13.4, 39.3 14.8, 39.5 16.3 C 39.6 17.7, 39.4 20.3, 38.3 21.8 C 37.3 23.3, 33.3 24.2, 32.9 25.6 C 32.5 26.8, 35.5 28, 35.8 29.5 C 36.1 31, 35.5 33.3, 34.7 34.7 C 33.9 36.1, 32 37.5, 30.8 37.7 C 29.5 38, 28.1 37.3, 27 36.3 C 25.9 35.2, 24.4 32.6, 23.9 31.8"/>
      <path pathLength="1" style={{ animationDuration: "0.45s", animationDelay: "0.42s" }} d="M 23.8 23.8 C 23.1 23.1, 20.9 21.4, 19.6 20.1 C 18.1 18.6, 16.7 16.4, 15.1 15.2 C 13.7 14.2, 11.6 13, 10.5 13.2 C 9.4 13.4, 8.7 14.9, 8.6 16.4 C 8.4 17.8, 8.6 20.2, 9.6 21.7 C 10.7 23.1, 14.5 24.3, 14.8 25.6 C 15.2 26.9, 12.4 28.1, 12.1 29.6 C 11.9 31.2, 12.1 33.4, 13 34.7 C 13.8 36.1, 15.6 37.4, 16.9 37.7 C 18.2 37.9, 19.8 37.1, 20.9 36.1 C 22.1 35, 23.3 32.4, 23.8 31.7"/>
      <path pathLength="1" style={{ animationDuration: "0.15s", animationDelay: "0.74s" }} d="M 23.9 17.1 C 23.9 16.4, 23.9 14.5, 23.6 13.3 C 23.4 12.1, 22.8 10.7, 22.6 10.2"/>
      <path pathLength="1" style={{ animationDuration: "0.15s", animationDelay: "0.84s" }} d="M 24 17.2 C 24.1 16.5, 24.2 14.6, 24.4 13.4 C 24.7 12.2, 25.3 10.8, 25.4 10.2"/>
      </g>
    </svg>
  );
}
