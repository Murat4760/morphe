"use client";

import ReheatAtHomeCard, { type ReheatMethod } from "./component";

const methods: ReheatMethod[] = [
  {
    id: "oven",
    label: "Oven",
    heat: "180°C fan",
    baseMinutes: 9,
    minutesPerExtraPortion: 2,
    tip: "Cover loosely, then uncover for 2 min.",
  },
  {
    id: "pan",
    label: "Pan",
    heat: "Low heat",
    baseMinutes: 5,
    minutesPerExtraPortion: 1,
    tip: "Add 1 tsp water and put the lid on.",
  },
  {
    id: "microwave",
    label: "Microwave",
    heat: "720 W",
    baseMinutes: 2.5,
    minutesPerExtraPortion: 0.5,
    tip: "Rest for 1 min before opening.",
  },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <ReheatAtHomeCard dish="lamb flatbread" methods={methods} initialPortions={2} autoDemo />
    </div>
  );
}
