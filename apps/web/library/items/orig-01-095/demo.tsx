"use client";

import DailyMenuMasthead from "./component";

export default function Demo() {
  return (
    <div className="box-border h-full w-full pb-[18%]">
      <DailyMenuMasthead startDate="2024-05-06" note="Kitchen 12:00-22:00" />
    </div>
  );
}
