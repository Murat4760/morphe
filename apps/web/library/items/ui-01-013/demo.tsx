"use client";

import { Magnetic } from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <div className="mt-[5cqw] flex w-[84cqw] flex-col items-center text-center">
        <p className="font-mono text-[4cqw] font-semibold uppercase tracking-wide text-steel">Our kitchen</p>
        <p className="display mt-[2cqw] max-w-[15ch] text-[7cqw] leading-none">Wood fired dishes tonight</p>
        <div className="mt-[4cqw] flex h-[20cqw] w-[68cqw] items-center justify-center rounded-full border border-rail bg-white">
          <Magnetic intensity={0.9} range={120}>
            <button
              type="button"
              className="rounded-full border-2 border-ink bg-ink px-[6cqw] py-[2.4cqw] text-[4.5cqw] font-semibold leading-none text-paper"
            >
              Book a table
            </button>
          </Magnetic>
        </div>
      </div>
    </div>
  );
}
