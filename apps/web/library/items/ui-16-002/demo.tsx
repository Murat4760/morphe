"use client";

import { Fire } from "./component";

const firePalette = [
  "--dither-paper",
  "color-mix(in oklch, var(--color-plate) 68%, var(--color-paper))",
  "--color-plate",
  "--color-ink",
] as const;

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <Fire
        height={0.36}
        scale={1.25}
        spread={1}
        wind={0.12}
        embers={0.7}
        intensity={0.78}
        palette={firePalette}
        className="absolute inset-0"
      />
      <div className="pointer-events-none absolute inset-x-[5cqw] top-[5cqw]">
        <div className="shelf max-w-[76cqw] p-[2.6cqw]">
          <p className="font-mono text-[4cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
            Wood fired
          </p>
          <p className="display mt-[1.4cqw] max-w-[15ch] text-[6.8cqw] leading-none">
            Lunch over open flame
          </p>
          <p className="mt-[1.8cqw] max-w-[34ch] text-[4.4cqw] leading-snug text-steel">
            Baked fish, flatbread and vegetables. Dinner 18:00 to 22:00.
          </p>
        </div>
      </div>
    </div>
  );
}
