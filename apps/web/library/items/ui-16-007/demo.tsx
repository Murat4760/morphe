"use client";

import { Metaballs } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <Metaballs
        className="absolute inset-0 h-full w-full"
        count={5}
        variant="solid"
        palette={[
          "--dither-paper",
          "color-mix(in oklch, var(--dither-ink) 34%, var(--dither-paper))",
          "--dither-ink",
        ]}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 p-[6cqw]">
        <div className="shelf w-[72cqw] p-[4cqw]">
          <p className="font-mono text-[4.2cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Neighbourhood kitchen
          </p>
          <p className="display mt-[2cqw] max-w-[15ch] text-[8cqw] leading-none">
            Warm bread, soft light
          </p>
        </div>
      </div>
    </div>
  );
}
