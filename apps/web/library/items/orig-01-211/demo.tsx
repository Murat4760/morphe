"use client";

import ColourInPlacemat from "./component";

export default function Demo() {
  return (
    <div className="h-full w-full overflow-hidden bg-paper pb-[18%] text-ink">
      <ColourInPlacemat autoDemo />
    </div>
  );
}
