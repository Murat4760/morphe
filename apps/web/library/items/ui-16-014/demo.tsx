"use client";

import { DitherText } from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-[55cqw] w-full items-center justify-center px-[5cqw]">
        <div className="text-center">
          <p className="font-mono text-[3.6cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
            Today at the pass
          </p>
          <DitherText
            as="h2"
            fill="gradient"
            direction="right"
            from={1}
            to={0.55}
            speed={0.55}
            className="display mt-[2.2cqw] text-[17cqw] leading-[0.95] tracking-[-0.04em]"
          >
            Tonight
          </DitherText>
          <p className="mx-auto mt-[2.4cqw] max-w-[68cqw] text-[3.9cqw] leading-snug text-steel">
            Wood-fired fish, lemon, herbs and warm bread.
          </p>
        </div>
      </div>
    </div>
  );
}
