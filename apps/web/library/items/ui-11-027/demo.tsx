"use client";

import { NoiseTexture } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-0 top-0 flex h-[55cqw] items-center justify-center p-[4cqw]">
        <section className="shelf relative h-[47cqw] w-[84cqw] overflow-hidden p-[4.5cqw]">
          <NoiseTexture
            className="opacity-80"
            frequency={0.34}
            noiseOpacity={0.52}
            octaves={4}
            slope={0.3}
          />
          <div className="relative z-10 flex h-full flex-col">
            <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
              Printed at noon
            </p>
            <h2 className="display mt-[2cqw] text-[7cqw] leading-none">Today’s set lunch</h2>
            <div className="mt-auto space-y-[1.6cqw] border-t-[0.35cqw] border-rail pt-[2.4cqw]">
              <p className="flex items-baseline justify-between gap-[3cqw] text-[4.5cqw] font-semibold leading-tight">
                <span>Celeriac soup</span>
                <span className="tabular-nums text-steel">£7</span>
              </p>
              <p className="flex items-baseline justify-between gap-[3cqw] text-[4.5cqw] font-semibold leading-tight">
                <span>Herb rice salad</span>
                <span className="tabular-nums text-steel">£9</span>
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
