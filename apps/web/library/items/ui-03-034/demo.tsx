"use client";

import CradleText from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full flex-col items-center overflow-hidden bg-paper px-[5cqw] pt-[6cqw] text-center text-ink">
      <p className="font-mono text-[4.2cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
        Tonight’s course
      </p>
      <CradleText text="Dinner" intro className="display mt-[1cqw] text-ink" />
      <p className="mt-[1.5cqw] max-w-[32ch] text-[4.2cqw] leading-snug text-steel">
        Wood fired fish, warm bread, late tables.
      </p>
    </div>
  );
}
