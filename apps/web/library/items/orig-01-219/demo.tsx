"use client";

import LimitedMenuNotice from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <LimitedMenuNotice
        reason="The wood oven is being repaired after breakfast service."
        returnWhen="tomorrow at 12:00"
        available={["Citrus salad", "Chickpea bowl", "Cured fish", "Baklava"]}
        paused={["Wood fired flatbread", "Oven rice", "Roast vegetables"]}
      />
    </div>
  );
}
