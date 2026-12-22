"use client";

import { DiaTextReveal } from "./component";

const phrase = "Wood fired bread";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full flex-col items-center justify-center overflow-hidden bg-paper px-[5%] pb-[14%] text-ink">
      <p className="mb-[2.5cqw] text-[4cqw] font-medium uppercase tracking-[0.18em] text-steel">
        Fresh from the oven
      </p>
      <DiaTextReveal
        text={phrase}
        duration={2.8}
        delay={0.2}
        textColor="var(--color-ink)"
        className="display text-center text-[7.5cqw] leading-none"
      />
    </div>
  );
}
