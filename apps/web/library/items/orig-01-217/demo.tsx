"use client";

import RibbonBannerTitle from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <RibbonBannerTitle as="h2" text="Wood fired dining" />
    </div>
  );
}
