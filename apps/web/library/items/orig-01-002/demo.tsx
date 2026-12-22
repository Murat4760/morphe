"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import SpecialDaysStrip, { type SpecialDay } from "./component";

function buildDays(): SpecialDay[] {
  const first = new Date();
  first.setHours(0, 0, 0, 0);

  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(first);
    date.setDate(first.getDate() + index);

    if (index === 2) {
      return {
        date,
        status: "closed",
        hours: "Closed all day",
        note: "Closed for a staff rest day.",
      };
    }
    if (index === 5) {
      return {
        date,
        status: "short",
        hours: "12:00-16:00",
        note: "Last seating is at 14:30.",
      };
    }
    if (index === 9) {
      return {
        date,
        status: "closed",
        hours: "Closed all day",
        note: "Closed for the holiday.",
      };
    }
    if (index === 11) {
      return {
        date,
        status: "short",
        hours: "17:00-21:00",
        note: "Last seating is at 19:30.",
      };
    }
    return {
      date,
      status: "open",
      hours: "12:00-22:30",
      note: "Kitchen open until 22:00.",
    };
  });
}

export default function Demo() {
  const days = useMemo(buildDays, []);
  const firstSpecial = Math.max(0, days.findIndex((day) => day.status !== "open"));
  const [selected, setSelected] = useState(0);
  const interacted = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!interacted.current) setSelected(firstSpecial);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [firstSpecial]);

  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-center justify-center px-[4cqw] pb-[20cqw]">
        <section className="shelf w-full p-[2cqw]" aria-label="Special opening days">
          <div className="flex items-baseline justify-between gap-[2cqw]">
            <h2 className="display text-[5.2cqw] leading-none">Special days</h2>
            <p className="shrink-0 text-[4cqw] font-medium leading-none text-steel">Next 14 days</p>
          </div>
          <SpecialDaysStrip
            days={days}
            selectedIndex={selected}
            onSelect={(index) => {
              interacted.current = true;
              setSelected(index);
            }}
            className="mt-[1cqw] text-[5cqw]"
          />
        </section>
      </div>
    </div>
  );
}
