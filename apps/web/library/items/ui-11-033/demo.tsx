"use client";

import PulsatingButton from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[9cqw] pt-[7cqw]">
        <div className="flex w-[76cqw] flex-col items-center text-center">
          <h2 className="display text-[6cqw] font-semibold leading-[0.95] tracking-[-0.03em]">
            Call ahead for tonight
          </h2>
          <p className="mt-[2cqw] text-[3.6cqw] leading-[1.15] text-steel">
            000 000 0000 · until 21:30
          </p>
          <PulsatingButton
            duration="3.2s"
            distance="2.2cqw"
            className="mt-[3.5cqw] min-h-11 rounded-full px-[5cqw] py-[2cqw] text-[4.8cqw] font-semibold leading-none tracking-[-0.01em] transition-colors hover:bg-plate hover:text-ink"
          >
            Call the kitchen
          </PulsatingButton>
        </div>
      </div>
    </div>
  );
}
