"use client";

import { useState } from "react";
import EscapementCountdown from "./component";

export default function Demo() {
  const [paused, setPaused] = useState(false);
  const [endAt] = useState(() => Date.now() + (2 * 3600 + 14 * 60 + 9) * 1000);

  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[4%] pb-[21%] pt-[2%] text-ink">
      <div className="shelf w-[84cqw] p-[3.5cqw]">
        <EscapementCountdown
          endsAt={endAt}
          paused={paused}
          label={<span className="text-[3.7cqw] font-semibold uppercase tracking-[0.08em] text-steel">Bookings close in</span>}
          className="grid grid-cols-[31%_minmax(0,1fr)] items-center gap-[4%]"
        >
          <div className="mt-[1.5cqw] min-w-0">
            <h2 className="text-[4.6cqw] font-semibold leading-tight text-balance">Friday dinner booking</h2>
            <p className="mt-[1cqw] text-[3.8cqw] leading-snug text-steel">
              Last table 21:00. Call 000 000 0000 for allergies.
            </p>
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => setPaused((value) => !value)}
              className="mt-[2.2cqw] min-h-[44px] rounded-[1.7cqw] border border-ink px-[3cqw] text-[3.9cqw] font-semibold transition-[background-color,color] duration-150 hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {paused ? "Resume clock" : "Pause clock"}
            </button>
          </div>
        </EscapementCountdown>
      </div>
    </div>
  );
}
