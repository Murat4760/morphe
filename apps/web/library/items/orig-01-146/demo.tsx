"use client";

import PencilledMenuCorrection from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <PencilledMenuCorrection
        course="Main course"
        dish="Charred chicken"
        before="with"
        oldWord="spinach"
        newWord="leeks"
        after="and lemon rice"
        price="£18"
        note="Corrected during evening service"
      />
    </div>
  );
}
