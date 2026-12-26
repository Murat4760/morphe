"use client";

import ScoresBySourceTable, { type ReviewSourceScore } from "./component";

const rows: ReviewSourceScore[] = [
  { id: "map", source: "Map listing", score: 4.7, count: 318, newest: "2026-12-19" },
  { id: "booking", source: "Booking site", score: 4.5, count: 126, newest: "2026-12-22" },
  { id: "cards", source: "Comment cards", score: 4.8, count: 84, newest: "2026-12-15" },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <ScoresBySourceTable rows={rows} autoDemo />
    </div>
  );
}
