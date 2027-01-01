"use client";

import StencilCrateHeading from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-paper p-[4%] pb-[max(58px,19%)] text-ink">
      <StencilCrateHeading
        text="Fresh bread daily"
        note="Baked at 06:30 · while it lasts"
        duration={1450}
      />
    </div>
  );
}
