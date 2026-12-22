"use client";

import CraftTimeRibbon, { type CraftTimeStep } from "./component";

const steps: CraftTimeStep[] = [
  { id: "ferment", label: "ferment", minutes: 48 * 60, durationLabel: "48 h", detail: "slow flavor" },
  { id: "proof", label: "proof", minutes: 12 * 60, durationLabel: "12 h", detail: "cool rise" },
  { id: "bake", label: "bake", minutes: 4, durationLabel: "4 min", detail: "stone heat" },
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2.5%] text-ink">
      <div className="shelf w-[94cqw] p-[2.1cqw] text-[3.5cqw]">
        <CraftTimeRibbon title="Flatbread craft" note="log time scale" steps={steps} />
      </div>
    </div>
  );
}
