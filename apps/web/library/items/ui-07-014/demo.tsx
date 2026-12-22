"use client";

import { useState } from "react";
import { FractionalPicker } from "./component";

export default function Demo() {
  const [guests, setGuests] = useState(2);

  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-0 top-0 bottom-[27%] flex items-center justify-center">
        <div className="w-[min(92%,600px)]">
          <div className="flex items-end justify-between gap-[3cqw]">
            <p id="guest-picker-label" className="text-[5cqw] font-semibold leading-none">Guests</p>
            <p className="text-[4.4cqw] leading-none text-steel">{guests} {guests === 1 ? "guest" : "guests"}</p>
          </div>
          <FractionalPicker
            min={1}
            max={8}
            defaultValue={2}
            itemWidth={72}
            height={104}
            labelledBy="guest-picker-label"
            onChange={setGuests}
            className="mt-[2cqw] w-full max-w-none"
          />
          <p className="mt-[1.7cqw] text-[3.9cqw] leading-tight text-steel">Drag the ruler, or use the arrow keys.</p>
        </div>
      </div>
    </div>
  );
}
