"use client";

import { ShimmerButton } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <div className="mt-[4cqw] flex w-[84cqw] flex-col items-center text-center">
        <p className="font-mono text-[3.7cqw] font-semibold uppercase tracking-wide text-steel">Our kitchen</p>
        <p className="display mt-[1.5cqw] max-w-[14ch] text-[6.2cqw] leading-none">Seats at six tonight</p>
        <p className="mt-[2cqw] max-w-[30ch] text-[4cqw] font-medium leading-snug text-steel">
          Warm bread, fish from the fire and a short seasonal menu.
        </p>
        <ShimmerButton
          shimmerColor="var(--color-plate)"
          background="var(--color-ink)"
          shimmerDuration="3.4s"
          className="mt-[3.5cqw] px-[6cqw] py-[2.4cqw] text-[4.4cqw] font-semibold"
        >
          Book a table
        </ShimmerButton>
      </div>
    </div>
  );
}
