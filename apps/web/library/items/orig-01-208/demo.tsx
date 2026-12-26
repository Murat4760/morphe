"use client";

import CitrusSliceDrift from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <CitrusSliceDrift count={11} seed="winter-citrus" />
      <div className="pointer-events-none absolute inset-x-0 bottom-[18%] top-0 flex items-center justify-center p-[5cqw]">
        <div className="shelf w-[66cqw] p-[4cqw] text-center shadow-[0_1cqw_2cqw_rgb(20_24_26/0.08)]">
          <p className="display text-balance text-[7cqw] leading-[0.95]">Citrus bright plates</p>
          <p className="mt-[1.6cqw] text-[3.8cqw] font-medium leading-[1.2] text-steel">
            Lemon, orange and lime lift the winter menu.
          </p>
        </div>
      </div>
    </div>
  );
}
