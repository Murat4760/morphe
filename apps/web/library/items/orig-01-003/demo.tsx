"use client";

import ScoreBreakdownBars, { type ScoreBreakdownRow } from "./component";

const rows: ScoreBreakdownRow[] = [
  { score: 5, count: 76 },
  { score: 4, count: 35 },
  { score: 3, count: 12 },
  { score: 2, count: 4 },
  { score: 1, count: 1 },
];

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-center justify-center px-[4cqw] pb-[20cqw]">
        <ScoreBreakdownBars
          rows={rows}
          title="Guest scores"
          footnote="Sample figures"
          className="shelf w-full p-[2.5cqw] text-[5.2cqw]"
        />
      </div>
    </div>
  );
}
