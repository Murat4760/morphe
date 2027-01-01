"use client";

import FlexibleEveningGrid, { type EveningAvailability } from "./component";

const days = [
  { id: "mon", label: "Monday", short: "M" },
  { id: "tue", label: "Tuesday", short: "T" },
  { id: "wed", label: "Wednesday", short: "W" },
  { id: "thu", label: "Thursday", short: "T" },
  { id: "fri", label: "Friday", short: "F" },
  { id: "sat", label: "Saturday", short: "S" },
  { id: "sun", label: "Sunday", short: "S" },
];

const sittings = [
  { id: "early", time: "17:30" },
  { id: "middle", time: "19:00" },
  { id: "late", time: "20:45" },
];

const availability: Record<string, EveningAvailability> = {
  "mon::early": "free",
  "mon::middle": "few",
  "mon::late": "free",
  "tue::early": "free",
  "tue::middle": "full",
  "tue::late": "few",
  "wed::early": "few",
  "wed::middle": "few",
  "wed::late": "free",
  "thu::early": "free",
  "thu::middle": "few",
  "thu::late": "full",
  "fri::early": "full",
  "fri::middle": "few",
  "fri::late": "few",
  "sat::early": "full",
  "sat::middle": "full",
  "sat::late": "few",
  "sun::early": "free",
  "sun::middle": "free",
  "sun::late": "full",
};

export default function Demo() {
  return (
    <div className="h-full w-full bg-paper p-[1.5%]" style={{ boxSizing: "border-box", paddingBottom: "max(58px, 21%)" }}>
      <FlexibleEveningGrid
        days={days}
        sittings={sittings}
        availability={availability}
        defaultSelected={{ dayId: "mon", sittingId: "early" }}
        autoDemo
      />
    </div>
  );
}
