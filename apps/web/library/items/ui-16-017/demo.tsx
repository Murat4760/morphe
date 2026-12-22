"use client";

import { DitheredLogo } from "./component";

const markUrl = new URL("./mark.svg", import.meta.url).href;

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4%] pb-[20%] text-ink">
      <div className="w-[88cqw]">
        <nav aria-label="Restaurant" className="shelf flex items-center justify-between gap-[3cqw] px-[4cqw] py-[3cqw]">
          <div className="flex min-w-0 items-center gap-[3cqw]">
            <DitheredLogo
              src={markUrl}
              alt="Meal mark"
              effect="scan"
              period={5}
              phase={0.15}
              cell={2}
              lazy={false}
              className="h-[clamp(2.4rem,10cqw,4rem)] text-ink"
            />
            <div className="min-w-0">
              <p className="truncate text-[4.7cqw] font-semibold leading-none">Restaurant menu</p>
              <p className="mt-[1.2cqw] truncate text-[3.8cqw] leading-none text-steel">Open 12:00 to 22:30</p>
            </div>
          </div>
          <span className="chip shrink-0 text-[3.8cqw]">Menu</span>
        </nav>
        <p className="mt-[3cqw] text-center text-[4.1cqw] leading-snug text-steel">The scan passes over the printed house mark.</p>
      </div>
    </div>
  );
}
