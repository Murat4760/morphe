"use client";

import LeafShade from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full">
      <LeafShade angle={-10} strength={0.24}>
        <div className="flex h-full items-start">
          <div className="shelf ml-[5cqw] mt-[4.5cqw] w-[54cqw] p-[2cqw]">
            <p className="m-0 font-mono text-[2.45cqw] font-semibold uppercase tracking-[0.05em] text-steel">
              Terrace wall
            </p>
            <h2 className="display m-0 mt-[0.7cqw] text-[6.5cqw] leading-[0.95] text-ink">
              Lunch in leaf shade
            </h2>
            <p className="m-0 mt-[1cqw] text-[3.05cqw] font-medium leading-[1.2] text-steel">
              Today 12:00-15:30 · tomato salad £9 · baked fish £18
            </p>
          </div>
        </div>
      </LeafShade>
    </div>
  );
}
