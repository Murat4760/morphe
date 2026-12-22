"use client";

import { InteractiveHoverButton } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <div className="mt-[7cqw] flex w-[84cqw] flex-col items-center text-center">
        <p className="font-mono text-[3.8cqw] font-semibold uppercase tracking-wide text-steel">Our kitchen</p>
        <p className="display mt-[2cqw] max-w-[13ch] text-[6.4cqw] leading-none">Dinner near the market</p>
        <InteractiveHoverButton className="mt-[4cqw] border-ink bg-white px-[5.5cqw] py-[2.4cqw] text-[4.4cqw] text-ink">
          See the menu
        </InteractiveHoverButton>
      </div>
    </div>
  );
}
