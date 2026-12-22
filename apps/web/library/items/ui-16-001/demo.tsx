"use client";

import { DitherImage } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <DitherImage
        src="/library/samples/06.webp"
        alt="Dining room at night"
        preset="duotone"
        color="ink"
        resolve={false}
        brightness={0.22}
        contrast={0.8}
        className="absolute inset-0 h-full w-full"
      />
      <div className="absolute inset-x-[4cqw] top-[4cqw]">
        <div className="shelf max-w-[68cqw] p-[2.6cqw]">
          <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Interior print
          </p>
          <p className="display mt-[1.4cqw] max-w-[18ch] text-[6.2cqw] leading-none">
            The front room before dinner
          </p>
        </div>
      </div>
    </div>
  );
}
