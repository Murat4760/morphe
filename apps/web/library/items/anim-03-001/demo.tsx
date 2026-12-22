"use client";

import { Ring } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[5cqw] pb-[20cqw] pt-[4cqw] text-ink">
      <section className="shelf w-[88cqw] p-[3.2cqw]" role="status" aria-live="polite">
        <div className="flex items-center gap-[4cqw]">
          <Ring aria-hidden="true" className="size-[9cqw] shrink-0 text-ink" />
          <div className="min-w-0">
            <p className="font-mono text-[5cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
              Booking
            </p>
            <p className="display mt-[1.8cqw] whitespace-nowrap text-[6cqw] leading-none">
              Checking tables…
            </p>
            <p className="mt-[2cqw] text-[5cqw] leading-snug text-steel">
              Friday at 19:30 for two guests
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
