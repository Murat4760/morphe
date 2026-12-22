"use client";

import { DitherGradient } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <DitherGradient
        mode="linear"
        angle={155}
        from={0.08}
        to={0.92}
        noise={0.18}
        speed={0.55}
        className="absolute inset-0"
      />
      <div className="relative z-10 flex h-full flex-col px-[5cqw] pb-[26cqw] pt-[5cqw]">
        <div className="shelf w-[86cqw] p-[2.5cqw]">
          <p className="display text-[7.2cqw] leading-none">Seasonal plates</p>
          <ul className="mt-[1.5cqw] space-y-[1.2cqw] text-[5cqw] leading-tight">
            <li className="flex items-baseline gap-[2cqw]">
              <span className="font-semibold">Baked hake</span>
              <span className="mb-[0.8cqw] flex-1 border-b border-dotted border-rail" />
              <span className="font-semibold tabular-nums">£19</span>
            </li>
            <li className="flex items-baseline gap-[2cqw]">
              <span className="font-semibold">Mushroom gnocchi</span>
              <span className="mb-[0.8cqw] flex-1 border-b border-dotted border-rail" />
              <span className="font-semibold tabular-nums">£16</span>
            </li>
          </ul>
          <p className="mt-[1.5cqw] text-[5cqw] leading-snug text-steel">Ask about allergens.</p>
        </div>
      </div>
    </div>
  );
}
