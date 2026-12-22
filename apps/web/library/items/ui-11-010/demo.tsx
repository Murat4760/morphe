"use client";

import { PixelImage } from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full bg-paper px-[4%] pt-[5%] text-ink">
      <figure className="shelf flex items-center gap-[5%] p-[3%]">
        <div className="size-[45cqw] shrink-0">
          <PixelImage src="/library/samples/08.webp" alt="Avocado and chickpea salad"
            grid="8x8" pixelFadeInDuration={550} maxAnimationDelay={850} colorRevealDelay={900} />
        </div>
        <figcaption>
          <p className="display text-[8cqw]">Garden salad</p>
          <p className="mt-[3cqw] font-mono text-[5.5cqw] font-semibold">$12</p>
        </figcaption>
      </figure>
    </div>
  );
}
