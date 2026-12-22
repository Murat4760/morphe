"use client";

import { StripedPattern } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-0 bottom-16 top-0">
        <div className="relative h-[18%] overflow-hidden bg-plate text-ink/35">
          <StripedPattern direction="left" width={14} height={14} className="stroke-1" />
        </div>

        <div className="absolute inset-x-[5cqw] top-1/2 -translate-y-1/2">
          <div className="shelf px-[5cqw] py-[3.5cqw] text-center">
            <h2 className="display text-[7cqw] leading-[0.95] font-semibold tracking-[-0.02em]">
              Takeaway window
            </h2>
            <p className="mx-auto mt-[1.5cqw] max-w-[72cqw] text-[4cqw] leading-[1.25] text-steel">
              Order at the side window from 12:00. Call 000 000 0000.
            </p>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-[18%] overflow-hidden bg-plate text-ink/35">
          <StripedPattern direction="right" width={14} height={14} className="stroke-1" />
        </div>
      </div>
    </div>
  );
}
