"use client";

import LittleShopfront from "./component";

const demoTime = new Date("2026-01-15T18:20:00");

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-paper p-2 pb-[20%] text-ink">
      <LittleShopfront opensAt="11:30" closesAt="22:00" now={demoTime} />
    </div>
  );
}
