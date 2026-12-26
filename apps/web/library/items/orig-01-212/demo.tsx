"use client";

import OccasionTablePreview from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-paper pb-[18%] text-ink">
      <OccasionTablePreview autoDemo prices={{ flowers: 6, card: 3, candle: 0, highchair: 0 }} />
    </div>
  );
}
