"use client";

import type { CSSProperties, ReactNode } from "react";

import "./leaf-shade.css";

type LeafShadeProps = {
  angle?: number;
  strength?: number;
  className?: string;
  children?: ReactNode;
};

function clampStrength(value: number) {
  return Math.min(0.45, Math.max(0, value));
}

export default function LeafShade({
  angle = -11,
  strength = 0.18,
  className = "",
  children,
}: LeafShadeProps) {
  const style = {
    "--leaf-angle": `${angle}deg`,
    "--leaf-strength": clampStrength(strength),
  } as CSSProperties;

  return (
    <div className={`leaf-shade ${className}`.trim()} style={style}>
      <svg
        className="leaf-shade-svg"
        viewBox="0 0 100 75"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <g className="leaf-shade-frame" fill="currentColor">
          <rect x="-12" y="11" width="124" height="2.7" rx="1.35" />
          <rect x="-12" y="39" width="124" height="2.1" rx="1.05" />
          <rect x="22" y="-9" width="2.8" height="94" rx="1.4" />
          <rect x="62" y="-9" width="2.2" height="94" rx="1.1" />
        </g>

        <g className="leaf-shade-leaves leaf-shade-leaves-a" fill="currentColor">
          <path
            className="leaf-shade-stem"
            d="M76 1C72 14 67 29 57 44"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="0.8"
          />
          <ellipse cx="78" cy="7" rx="7.2" ry="2.7" transform="rotate(-27 78 7)" />
          <ellipse cx="70" cy="12" rx="6.4" ry="2.5" transform="rotate(24 70 12)" />
          <ellipse cx="80" cy="17" rx="6.8" ry="2.6" transform="rotate(-16 80 17)" />
          <ellipse cx="68" cy="23" rx="7.4" ry="2.8" transform="rotate(31 68 23)" />
          <ellipse cx="75" cy="30" rx="6.1" ry="2.4" transform="rotate(-31 75 30)" />
          <ellipse cx="62" cy="36" rx="6.9" ry="2.5" transform="rotate(21 62 36)" />
          <ellipse cx="67" cy="43" rx="5.7" ry="2.2" transform="rotate(-20 67 43)" />
          <ellipse cx="55" cy="47" rx="6.2" ry="2.3" transform="rotate(28 55 47)" />
        </g>

        <g className="leaf-shade-leaves leaf-shade-leaves-b" fill="currentColor">
          <path
            className="leaf-shade-stem"
            d="M98 35C87 43 76 53 67 69"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="0.75"
          />
          <ellipse cx="94" cy="37" rx="6.6" ry="2.4" transform="rotate(-38 94 37)" />
          <ellipse cx="86" cy="43" rx="5.8" ry="2.2" transform="rotate(23 86 43)" />
          <ellipse cx="91" cy="50" rx="6.1" ry="2.3" transform="rotate(-18 91 50)" />
          <ellipse cx="80" cy="55" rx="6.6" ry="2.5" transform="rotate(29 80 55)" />
          <ellipse cx="75" cy="63" rx="5.5" ry="2.1" transform="rotate(-28 75 63)" />
          <ellipse cx="66" cy="69" rx="5.8" ry="2.1" transform="rotate(20 66 69)" />
        </g>

        <g className="leaf-shade-leaves leaf-shade-leaves-c" fill="currentColor">
          <path
            className="leaf-shade-stem"
            d="M10 67C18 57 28 49 42 45"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="0.7"
          />
          <ellipse cx="13" cy="65" rx="5.9" ry="2.2" transform="rotate(34 13 65)" />
          <ellipse cx="21" cy="58" rx="5.4" ry="2" transform="rotate(-24 21 58)" />
          <ellipse cx="29" cy="53" rx="5.7" ry="2.1" transform="rotate(19 29 53)" />
          <ellipse cx="38" cy="47" rx="5.2" ry="1.9" transform="rotate(-18 38 47)" />
        </g>
      </svg>
      <div className="leaf-shade-content">{children}</div>
    </div>
  );
}
