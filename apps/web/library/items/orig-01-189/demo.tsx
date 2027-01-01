"use client";

import CandleGlowVignette from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-[#14181a]">
      <CandleGlowVignette strength={0.95}>
        <div className="flex h-full w-full items-center justify-center px-[7cqw] pb-[14cqw] pt-[4cqw] text-center">
          <div className="max-w-[72cqw]">
            <p className="text-[3.4cqw] font-semibold uppercase tracking-[0.14em] text-[#c9cec8]">After 21:00</p>
            <h2 className="display mt-[1.4cqw] text-[8cqw] leading-none text-[#eef0ec]">Evening tables</h2>
            <p className="mx-auto mt-[2.2cqw] max-w-[52cqw] text-[3.8cqw] leading-snug text-[#eef0ec]">
              A few quiet tables remain tonight. Call 000 000 0000.
            </p>
          </div>
        </div>
      </CandleGlowVignette>
    </div>
  );
}
