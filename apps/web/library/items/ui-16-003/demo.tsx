"use client";

import { Smoke } from "./component";

const smokePalette = [
  "--dither-paper",
  "color-mix(in oklch, var(--color-steel) 58%, var(--color-paper))",
  "--color-steel",
] as const;

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <Smoke
        scale={1.1}
        height={0.72}
        wind={-0.25}
        density={0.7}
        palette={smokePalette}
        className="absolute inset-0"
      />
      <div className="pointer-events-none absolute inset-x-[5cqw] top-[5cqw]">
        <div className="shelf max-w-[76cqw] p-[3.2cqw]">
          <p className="font-mono text-[5cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
            From the grill
          </p>
          <p className="display mt-[2cqw] max-w-[15ch] text-[8cqw] leading-none">
            Smoke, citrus and slow lamb
          </p>
          <p className="mt-[2.4cqw] max-w-[34ch] text-[5cqw] leading-snug text-steel">
            Served Tuesday to Sunday, 12:00 to 22:00.
          </p>
        </div>
      </div>
    </div>
  );
}
