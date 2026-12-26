"use client";

import CanIBringIt, { type BringRule } from "./component";

const rules: BringRule[] = [
  {
    id: "dog",
    label: "dog",
    aliases: ["puppy", "pet"],
    decision: "yes",
    reason: "Yes, quiet dogs are welcome at the window tables.",
  },
  {
    id: "cake",
    label: "cake",
    aliases: ["birthday cake"],
    decision: "ask",
    reason: "Ask first so we can keep it cold and bring it out safely.",
  },
  {
    id: "own-wine",
    label: "own wine",
    aliases: ["wine", "bottle"],
    decision: "ask",
    reason: "Ask first; corkage depends on the evening and the table.",
  },
  {
    id: "pushchair",
    label: "pushchair",
    aliases: ["stroller", "pram"],
    decision: "yes",
    reason: "Yes, there is space beside the front bench.",
  },
  {
    id: "laptop",
    label: "laptop",
    aliases: ["computer", "work"],
    decision: "no",
    reason: "No laptops after 18:00; lunch is fine until 15:00.",
  },
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pb-[20%] pt-[1%] text-ink">
      <div className="w-[94cqw] text-[clamp(9px,3.2cqw,20px)]">
        <CanIBringIt
          rules={rules}
          phone="000 000 0000"
          commonIds={["dog", "cake", "own-wine"]}
          initialTermId="dog"
          autoSelectTermId="own-wine"
          autoSelectDelayMs={650}
        />
      </div>
    </div>
  );
}
