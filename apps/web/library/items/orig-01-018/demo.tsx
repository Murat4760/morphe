"use client";

import CaptionCueTrack, { type CaptionCue } from "./component";

const cues: CaptionCue[] = [
  { start: 0, end: 2, text: "Bread from the oven" },
  { start: 2, end: 5, text: "Steam over the counter" },
  { start: 5, end: 6, text: "Citrus, smoke, warm bread" },
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[4%] text-ink">
      <div className="shelf w-[94cqw] p-[2.4cqw] text-[3.65cqw]">
        <CaptionCueTrack
          cues={cues}
          duration={8}
          initialTime={1.1}
          autoPlay
          title="Caption cues"
        />
      </div>
    </div>
  );
}
