"use client";

import type { Item } from "@/library/types";
import { LiveDemo, PreviewErrorBoundary } from "./Preview";

export default function FrameDemo({ item }: { item: Item }) {
  return (
    <div className="h-full w-full" style={{ contain: "paint", transform: "translateZ(0)" }} data-frame-item={item.id}>
      <PreviewErrorBoundary item={item}>
        <LiveDemo item={item} />
      </PreviewErrorBoundary>
    </div>
  );
}
