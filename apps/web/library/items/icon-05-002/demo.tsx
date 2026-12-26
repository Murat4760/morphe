"use client";

import AutumnHarvestDoodles from "./component";

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper pb-[18%] text-ink">
      <div className="shelf w-[88cqw] px-[3cqw] py-[2.2cqw]">
        <div className="flex items-baseline justify-between gap-[2cqw]">
          <p className="display text-[5.6cqw] leading-none">Autumn menu</p>
          <p className="text-[3cqw] font-bold leading-none text-steel">from 12:00</p>
        </div>
        <AutumnHarvestDoodles className="mt-[1.2cqw]" />
        <div className="mt-[1.1cqw] flex items-baseline justify-between gap-[2cqw] border-t border-rail pt-[1cqw]">
          <p className="text-[3.25cqw] font-semibold leading-[1.1]">Pumpkin pie, burnt honey cream</p>
          <p className="display text-[4.4cqw] leading-none">₺180</p>
        </div>
      </div>
    </div>
  );
}
