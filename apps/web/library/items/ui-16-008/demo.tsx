"use client";

import { Moire } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <Moire
        className="absolute inset-0 h-full w-full"
        variant="rings"
        bands={3}
        pitch={4}
        drift={0.8}
        warp={0.45}
        mask="center"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 p-[6cqw]">
        <div className="shelf ml-auto w-[66cqw] p-[4cqw] text-right">
          <p className="font-mono text-[4.2cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Tonight’s print menu
          </p>
          <p className="display mt-[2cqw] max-w-[14ch] text-[7.6cqw] leading-none">
            Fresh sheets at five
          </p>
        </div>
      </div>
    </div>
  );
}
