"use client";

import ExportQueueProgress, { type ExportQueueRow } from "./component";

const rows: ExportQueueRow[] = [
  {
    id: "story",
    label: "9:16",
    detail: "Story reel",
    shape: "portrait",
    durationMs: 3600,
    size: "18\u00a0MB",
  },
  {
    id: "post",
    label: "1:1",
    detail: "Menu post",
    shape: "square",
    durationMs: 3000,
    size: "11\u00a0MB",
  },
  {
    id: "wide",
    label: "16:9",
    detail: "Room wide",
    shape: "wide",
    durationMs: 3400,
    size: "24\u00a0MB",
  },
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2%] text-ink">
      <div className="w-[94cqw] text-[5cqw]">
        <ExportQueueProgress rows={rows} title="Export queue" />
      </div>
    </div>
  );
}
