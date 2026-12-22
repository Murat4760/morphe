"use client";

import { useState } from "react";
import { TextareaWithCounter } from "./component";

export default function Demo() {
  const [note, setNote] = useState("Nut allergy at one seat. Please keep nut dishes away from the whole table.");
  const error = note.trim().length < 12 ? "Tell us a little more so the kitchen can prepare." : "";

  return (
    <div className="@container relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute inset-x-0 bottom-16 top-0 flex items-center justify-center px-[5cqw]">
        <div className="shelf w-[84cqw] p-[3cqw]">
          <h2 className="display text-[5.4cqw] leading-none">Table notes</h2>
          <div className="mt-[2cqw]">
            <label className="block text-[3.7cqw] font-semibold" htmlFor="booking-notes">Allergies or occasion</label>
            <TextareaWithCounter
              aria-describedby="booking-notes-help booking-notes-error"
              aria-invalid={error ? true : undefined}
              autoComplete="off"
              className="mt-[0.8cqw] min-h-[10cqw] rounded-[1.6cqw] border-[0.4cqw] px-[2.2cqw] py-[1.5cqw] text-[3.7cqw] leading-[1.2]"
              id="booking-notes"
              name="notes"
              onChange={(event) => setNote(event.target.value)}
              placeholder="Nut allergy, birthday, high chair…"
              rows={3}
              value={note}
              announceWhenRemaining={10}
              counterClassName="mt-[0.6cqw] text-[3cqw] leading-none text-steel"
              maxLength={84}
            />
            <p className="mt-[0.8cqw] text-[3.1cqw] leading-[1.2] text-steel" id="booking-notes-help">We read these before seating you.</p>
            <p className="mt-[0.5cqw] min-h-[3.6cqw] text-[3.1cqw] font-medium leading-[1.2]" id="booking-notes-error">{error}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
