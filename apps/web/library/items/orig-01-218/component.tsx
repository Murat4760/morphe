"use client";

import { useId, type ReactNode } from "react";

import "./printed-tray-liner.css";

type PrintedTrayLinerProps = {
  items: string[];
  children?: ReactNode;
  className?: string;
};

const fallbackItems = ["Flatbread", "Citrus salad", "Wood oven rice", "Baklava", "Chickpea bowl", "Iced tea"];

const printRows = [
  { x: 10, y: 29, size: "large", index: 0 },
  { x: 117, y: 31, size: "small", index: 1 },
  { x: 25, y: 68, size: "small", index: 2 },
  { x: 99, y: 101, size: "large", index: 3 },
  { x: 15, y: 139, size: "small", index: 4 },
  { x: 139, y: 148, size: "small", index: 5 },
];

function PrintLines({ items, register = false }: { items: string[]; register?: boolean }) {
  return (
    <g className={register ? "ptl-register-lines" : "ptl-main-lines"}>
      {printRows.map((row) => (
        <text
          key={`${row.x}-${row.y}-${row.index}`}
          x={row.x}
          y={row.y}
          className={row.size === "large" ? "ptl-word-large" : "ptl-word-small"}
        >
          {items[row.index % items.length]}
        </text>
      ))}
    </g>
  );
}

export default function PrintedTrayLiner({ items, children, className = "" }: PrintedTrayLinerProps) {
  const patternId = useId().replace(/:/g, "");
  const words = items.length ? items : fallbackItems;

  return (
    <div className={`ptl ${className}`.trim()}>
      <div className="ptl-paper">
        <svg
          className="ptl-print"
          viewBox="0 0 640 480"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <pattern
              id={patternId}
              width="214"
              height="164"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(90 107 82)"
            >
              <PrintLines items={words} register />
              <PrintLines items={words} />
            </pattern>
          </defs>
          <rect width="640" height="480" fill={`url(#${patternId})`} />
        </svg>
        <div className="ptl-sweep" aria-hidden="true" />
        {children ? <div className="ptl-content">{children}</div> : null}
      </div>
    </div>
  );
}
