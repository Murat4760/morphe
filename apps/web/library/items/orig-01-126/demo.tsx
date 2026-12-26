"use client";

import FilledCommentCard from "./component";

const rows = [
  { label: "Food", note: "hot and timed", ticked: true },
  { label: "Service", note: "careful", ticked: true },
  { label: "Room", note: "warm light", ticked: true },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <FilledCommentCard
        rows={rows}
        comment="Warm room, careful service, excellent fish."
        tableLabel="Table 12"
        dateLabel="24 Dec, supper"
      />
    </div>
  );
}
