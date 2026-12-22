"use client";

import WeekdayAvailability from "./component";

export default function Demo() {
  return (
    <div className="@container h-full w-full">
      <div className="flex h-full w-full items-start justify-center overflow-hidden bg-paper pt-[5cqw] text-ink">
        <style>{`
        .weekday-demo fieldset > legend {
          font-size: 4.5cqw !important;
          line-height: 1.15 !important;
        }
        .weekday-demo fieldset > div {
          gap: 1.4cqw !important;
          margin-top: 2.4cqw !important;
        }
        .weekday-demo fieldset > div > label {
          width: 11.4cqw !important;
          height: 11.4cqw !important;
        }
        .weekday-demo fieldset > div > label > span[aria-hidden="true"] {
          font-size: 4.8cqw !important;
          line-height: 1 !important;
        }
        `}</style>
        <div className="weekday-demo shelf w-[96cqw] p-[3cqw]">
          <WeekdayAvailability />
          <p className="mt-[3cqw] text-[4.2cqw] leading-snug text-steel">
            Sunday is closed.
          </p>
        </div>
      </div>
    </div>
  );
}
