"use client";

import { SquareGrid } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4%] pb-[18%] text-ink">
      <div className="shelf w-[78cqw] p-[5cqw]">
        <div className="flex items-center gap-[4cqw]">
          <SquareGrid
            size={5}
            className="shrink-0 text-[9cqw]"
            style={{ "--mask-color": "var(--color-white)" } as React.CSSProperties}
          />
          <div className="min-w-0">
            <p className="text-[5.3cqw] font-semibold leading-tight">Loading dining room photos…</p>
            <p className="mt-[1.2cqw] text-[4.4cqw] leading-snug text-steel">The gallery opens in a moment.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
