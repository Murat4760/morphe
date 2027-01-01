"use client";

import MokaPotProgress from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-paper">
      <MokaPotProgress
        title="Coffee for table six"
        detail="Water warms, coffee climbs, the top fills."
        label="Coffee for table six progress"
      />
    </div>
  );
}
