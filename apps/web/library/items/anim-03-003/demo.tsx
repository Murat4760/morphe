"use client";

import { ClockRing } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[6cqw] pt-[7cqw] text-ink">
      <div className="shelf flex w-full items-center gap-[5cqw] p-[5cqw]">
        <ClockRing
          aria-label="Table wait about 8 minutes"
          className="size-[18cqw] shrink-0 border-[0.7cqw] text-ink"
        />
        <div className="min-w-0">
          <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Holding your table
          </p>
          <p className="display mt-[2cqw] text-[7.5cqw] leading-none">About 8 minutes</p>
          <p className="mt-[1.5cqw] text-[4.2cqw] leading-snug text-steel">We’ll seat you soon.</p>
        </div>
      </div>
    </div>
  );
}
