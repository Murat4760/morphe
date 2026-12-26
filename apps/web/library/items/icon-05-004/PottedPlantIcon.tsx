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

export default function PottedPlantIcon({ animated = true, ...props }: DoodleIconProps) {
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
      <path pathLength="1" style={{ animationDuration: "0.27s", animationDelay: "0.00s" }} d="M 26 15 C 26.1 14.2, 26.1 13.4, 26.1 12.6 C 26.3 12.1, 26.4 11.5, 26.4 10.9 C 26.8 10.5, 27.1 10.2, 27.3 9.7 C 27.7 9.5, 28.2 9, 28.5 8.7 C 29 8.8, 29.6 8.7, 30.2 8.6 C 30.7 8.6, 31.1 8.6, 31.6 8.5 C 31.6 8.6, 31.8 8.7, 31.8 8.6 C 31.9 8.8, 31.9 8.8, 32 8.6 C 31.9 8.8, 32 8.9, 32.2 8.9 C 32.2 9, 32.2 9, 32.3 8.9 C 32.1 9.4, 32 9.9, 32 10.5 C 31.8 11, 31.8 11.4, 31.8 12 C 31.5 12.4, 31.2 12.9, 31.1 13.4 C 30.5 13.6, 30 13.9, 29.6 14.4 C 29.1 14.3, 28.6 14.4, 28.2 14.5 C 27.7 14.5, 27.2 14.6, 26.7 14.8 C 26.1 15.1, 25.7 15.4, 25.3 15.9 C 24.9 16.2, 24.5 16.7, 24.4 17.2 C 24.1 17.8, 24 18.3, 24.1 18.8 C 24.1 19.6, 24.1 20.4, 24.4 21.2 C 24.4 22.2, 24.7 23, 25.1 23.8 C 24.8 24.4, 24.6 25, 24.6 25.5 C 24.4 25.9, 24.1 26.3, 24 26.7"/>
      <path pathLength="1" style={{ animationDuration: "0.18s", animationDelay: "0.19s" }} d="M 15.8 14.6 C 16.4 14.5, 17.1 14.2, 17.5 13.8 C 18.2 13.8, 18.8 13.8, 19.5 13.5 C 20.1 13.8, 20.6 14.1, 21.1 14.2 C 21.6 14.6, 22.1 15, 22.7 15.4 C 22.8 15.9, 23.2 16.4, 23.6 16.8 C 23.6 17.4, 23.8 17.9, 24.1 18.5 C 23.4 18.7, 22.8 19.1, 22.2 19.5 C 21.6 19.5, 21.1 19.5, 20.4 19.6 C 19.8 19.4, 19.3 19.2, 18.7 19.2 C 18.2 18.7, 17.7 18.4, 17.1 18.1 C 16.9 17.5, 16.6 17, 16.2 16.6 C 16.2 15.8, 16 15.1, 15.8 14.4"/>
      <path pathLength="1" style={{ animationDuration: "0.35s", animationDelay: "0.31s" }} d="M 14.7 27.9 C 14.6 27.8, 14.6 27.7, 14.8 27.6 C 14.7 27.3, 14.8 27.1, 15 26.9 C 15.2 26.7, 15.3 26.7, 15.5 26.8 C 15.6 26.7, 15.8 26.7, 15.9 26.8 C 21.3 26.3, 26.6 26.2, 32 26.9 C 32.2 26.9, 32.3 26.9, 32.4 26.7 C 32.7 26.6, 32.9 26.7, 33 26.9 C 33.2 27.1, 33.3 27.4, 33.1 27.7 C 33.4 27.8, 33.6 28, 33.6 28.3 C 33.7 28.6, 33.7 28.9, 33.5 29.1 C 33.5 29.5, 33.4 29.9, 33.1 30.2 C 33.2 30.3, 33.3 30.3, 33.1 30.3 C 33 30.6, 32.8 30.7, 32.5 30.7 C 32.4 30.8, 32.3 30.9, 32.1 30.7 C 26.8 31.3, 21.5 31.5, 16.2 30.9 C 15.9 30.9, 15.6 30.8, 15.5 30.5 C 15.3 30.4, 15.2 30.4, 15.1 30.6 C 14.8 30.4, 14.6 30.2, 14.5 29.9 C 14.4 29.6, 14.5 29.4, 14.7 29.1 C 14.6 28.7, 14.6 28.3, 14.7 27.9 Z"/>
      <path pathLength="1" style={{ animationDuration: "0.22s", animationDelay: "0.55s" }} d="M 16.7 30.6 C 16.9 32.9, 17.3 35.2, 17.9 37.5 C 17.8 37.9, 17.9 38.3, 18.1 38.6 C 18.2 38.8, 18.4 38.9, 18.7 38.8 C 18.8 39.2, 19.1 39.3, 19.4 39.4 C 19.7 39.6, 19.9 39.6, 20.2 39.4 C 22.6 39.5, 25.1 39.5, 27.6 39.3 C 27.9 39.5, 28.1 39.5, 28.4 39.4 C 28.8 39.4, 29 39.3, 29.2 39 C 29.5 38.9, 29.8 38.6, 29.9 38.3 C 30.1 38, 30.1 37.7, 29.9 37.4 C 30.6 35.3, 31 33.2, 31.2 30.9"/>
      </g>
    </svg>
  );
}
