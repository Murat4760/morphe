"use client";

import StarTileFloor from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-0">
        <StarTileFloor />
      </div>
      <div className="pointer-events-none absolute left-1/2 top-[6cqw] w-[72cqw] -translate-x-1/2">
        <div className="shelf p-[3cqw]">
          <p className="m-0 font-mono text-[2.6cqw] font-semibold uppercase tracking-[0.08em] text-steel">Private dining</p>
          <h2 className="display m-0 mt-[0.7cqw] text-[5.2cqw] leading-none tracking-[-0.025em]">Winter menu upstairs</h2>
          <p className="m-0 mt-[1cqw] text-[3cqw] font-semibold leading-[1.2] text-steel">
            Twelve seats, five courses, £48 each. Served Tuesday to Saturday.
          </p>
        </div>
      </div>
    </div>
  );
}
