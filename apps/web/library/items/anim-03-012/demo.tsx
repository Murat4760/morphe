"use client";

import { AnalyzingImage } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4%] pb-[19%] text-ink">
      <section className="shelf w-[82cqw] p-[4cqw]" aria-live="polite">
        <p className="font-mono text-[3.9cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
          Photo gallery
        </p>
        <div className="mt-[3.5cqw] flex items-center gap-[4cqw]">
          <AnalyzingImage className="size-[16cqw] shrink-0 text-ink" />
          <div className="min-w-0">
            <p className="text-[5cqw] font-semibold leading-tight">Loading dining room photo…</p>
            <p className="mt-[1.4cqw] text-[4.2cqw] leading-snug text-steel">The gallery opens in a moment.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
