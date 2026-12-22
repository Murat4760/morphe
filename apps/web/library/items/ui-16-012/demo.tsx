"use client";

import { DitherOrb } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <DitherOrb
        color="ink"
        highlight="--color-plate"
        background="--dither-paper"
        size={0.25}
        morph={0.9}
        lean={1}
        glow={0.45}
        speed={0.6}
        className="absolute inset-y-0 left-[22cqw] w-[100cqw]"
      />
      <div className="relative z-10 flex h-full flex-col px-[5cqw] pb-[27cqw] pt-[5cqw]">
        <div className="shelf w-[45cqw] p-[2.6cqw]">
          <p className="display text-[5.5cqw] leading-none">A quiet table, a warm light.</p>
          <p className="mt-[1.2cqw] text-[5cqw] leading-snug text-steel">Wood fired fish and wine.</p>
        </div>
      </div>
    </div>
  );
}
