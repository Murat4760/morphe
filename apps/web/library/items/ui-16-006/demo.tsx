"use client";

import { FlowField } from "./component";

export default function Demo() {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <FlowField
        angle={70}
        className="absolute inset-0"
        density={1.1}
        intensity={0.48}
        palette={["#eef0ec", "#7f888c", "#14181a"]}
        speed={0.8}
        turbulence={1}
        variant="streaks"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 p-[6cqw]">
        <div className="shelf max-w-[78cqw] p-[4cqw]">
          <h2 className="display max-w-[14ch] text-[7cqw] leading-none">Evening tables in the garden</h2>
          <p className="mt-[2cqw] text-[4cqw] leading-snug text-steel">Open 12:00-23:00 · 000 000 0000</p>
        </div>
      </div>
    </div>
  );
}
