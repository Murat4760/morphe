"use client";

import MaskRevealUp from "./component";

const lines = [
  "Fresh pasta\nevery morning.",
  "Slow bread,\nbaked at dawn.",
  "Table for two,\nby the window.",
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full bg-paper text-ink">
      <MaskRevealUp text={lines} holdMs={2600} className="display h-full text-[10cqw]" />
    </div>
  );
}
