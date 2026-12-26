import type { CSSProperties, ReactNode } from "react";

import "./gingham-cloth.css";

export type GinghamClothProps = {
  clothColor?: string;
  checkColor?: string;
  checkSize?: number;
  foldAt?: number;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function GinghamCloth({
  clothColor = "#f3eee4",
  checkColor = "#a33f2f",
  checkSize = 28,
  foldAt = 68,
  children,
  className = "",
  style,
}: GinghamClothProps) {
  const variables = {
    "--gc-cloth": clothColor,
    "--gc-check": checkColor,
    "--gc-size": `${clamp(checkSize, 8, 96)}px`,
    "--gc-fold": `${clamp(foldAt, 8, 92)}%`,
    ...style,
  } as CSSProperties;

  return (
    <div className={`gingham-cloth ${className}`.trim()} style={variables}>
      <div className="gingham-cloth__content">{children}</div>
    </div>
  );
}
