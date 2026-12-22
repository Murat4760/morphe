"use client";

import FramePaletteSwatches from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2%] text-ink">
      <div className="w-[94cqw] text-[4.5cqw]">
        <FramePaletteSwatches
          src="/library/samples/07.webp"
          alt="Pizza in a wood-fired oven"
          width={1200}
          height={900}
          frameLabel="Oven fire · 00:07:12"
          title="Frame palette"
        />
      </div>
    </div>
  );
}
