"use client";

import type { CSSProperties } from "react";
import HeadlineInlinePhotos, { type HeadlinePart } from "./component";

const parts: HeadlinePart[] = [
  "Warm",
  "bread",
  { type: "photo", src: "/library/samples/09.webp", width: 1200, height: 900, widthEm: 1.68 },
  "bright",
  "salad",
  { type: "photo", src: "/library/samples/08.webp", width: 1200, height: 900, widthEm: 1.68 },
  "fish",
  "from",
  "the",
  "fire",
  { type: "photo", src: "/library/samples/02.webp", width: 1200, height: 900, widthEm: 1.78, dropAtCompact: true },
  "at",
  "noon.",
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "20%" }}>
      <HeadlineInlinePhotos parts={parts} style={{ "--hip-size": "7.8cqw" } as CSSProperties} />
    </div>
  );
}
