"use client";

import { Horizon } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-ink text-paper">
      <Horizon
        className="absolute inset-0"
        skyColor="--color-ink"
        glowColor="--color-plate"
        horizon={0.22}
        curve={0.66}
        glow={0.65}
        aurora={0.3}
        stars={1.1}
        speed={0.8}
      />
      <div className="absolute inset-x-[6cqw] top-[6cqw]">
        <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.04em] text-paper/70">
          Evening seating
        </p>
        <p className="display mt-[2.4cqw] text-[8.5cqw] leading-none text-paper">
          Dinner after sunset
        </p>
        <p className="mt-[2.4cqw] text-[4.2cqw] leading-snug text-paper/75">
          Kitchen open until 23:00.
        </p>
      </div>
    </div>
  );
}
