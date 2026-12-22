"use client";

import { ShadowText } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4%] pb-[20%] text-ink">
      <div className="w-full text-center">
        <ShadowText
          as="h2"
          reach={0.72}
          className="mx-auto max-w-[10ch] text-balance font-semibold text-[clamp(2rem,11cqw,4.5rem)] leading-[0.95] tracking-[-0.04em] text-ink"
        >
          Dinner at golden hour
        </ShadowText>
        <p className="mt-[3cqw] text-[4.8cqw] leading-snug text-steel">Kitchen open 12:00 to 22:30 · 020 7946 0018</p>
      </div>
    </div>
  );
}
