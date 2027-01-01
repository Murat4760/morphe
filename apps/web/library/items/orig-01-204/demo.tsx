"use client";

import StitchedLinenHeading from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper pb-[max(58px,18%)] text-ink">
      <div className="w-[76cqw] max-w-[20rem]">
        <p className="mb-[1.4cqw] text-center text-[clamp(0.7rem,3cqw,0.95rem)] font-semibold leading-none text-steel">Today at the counter</p>
        <StitchedLinenHeading text="Bread" speed={280} />
        <p className="mt-[1.4cqw] text-center text-[clamp(0.72rem,3.2cqw,1rem)] font-semibold leading-tight text-steel">
          sliced to order from 11:30
        </p>
      </div>
    </div>
  );
}
