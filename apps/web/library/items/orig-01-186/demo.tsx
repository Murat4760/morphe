"use client";

import TerraceSunTimes from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-paper">
      <TerraceSunTimes
        latitude={41.03}
        longitude={28.97}
        date="2026-06-21"
        utcOffsetMinutes={180}
        facingDegrees={135}
        facingArcDegrees={110}
        showMinutes={720}
      />
    </div>
  );
}
