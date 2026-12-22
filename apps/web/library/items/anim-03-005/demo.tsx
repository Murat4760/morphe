"use client";

import { useEffect, useState } from "react";
import { PulseDot } from "./component";

const OPEN_MINUTES = 6 * 60;
const CLOSE_MINUTES = 1 * 60;

function isOpenAt(date: Date) {
  const minutes = date.getHours() * 60 + date.getMinutes();
  if (CLOSE_MINUTES <= OPEN_MINUTES) {
    return minutes >= OPEN_MINUTES || minutes < CLOSE_MINUTES;
  }
  return minutes >= OPEN_MINUTES && minutes < CLOSE_MINUTES;
}

export default function Demo() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const open = now ? isOpenAt(now) : true;

  return (
    <div className="@container flex h-full w-full justify-center overflow-hidden bg-paper pt-[5cqw] text-ink">
      <section className="shelf h-fit w-[84cqw] p-[4cqw]" aria-labelledby="hours-title">
        <div className="flex items-start justify-between gap-[3cqw]">
          <div>
            <p className="font-mono text-[3.5cqw] font-semibold uppercase leading-none tracking-[0.04em] text-steel">
              Today’s hours
            </p>
            <h2 id="hours-title" className="display mt-[1.5cqw] text-[6.8cqw] leading-none">
              Counter open late
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-[1.6cqw] pt-[0.8cqw]">
            {open ? (
              <PulseDot label="Open now" className="size-[2.7cqw] text-ink" />
            ) : (
              <span role="status" className="size-[2.7cqw] rounded-full bg-steel">
                <span className="sr-only">Closed</span>
              </span>
            )}
            <span aria-hidden="true" className="text-[4cqw] font-semibold leading-none">
              {open ? "Open now" : "Closed"}
            </span>
          </div>
        </div>
        <div className="mt-[3.5cqw] border-t border-rail pt-[2.6cqw] text-[4cqw] leading-relaxed">
          <p className="flex justify-between gap-[3cqw]">
            <span className="text-steel">Every day</span>
            <span className="font-semibold">06:00-01:00</span>
          </p>
          <p className="mt-[1.2cqw] flex justify-between gap-[3cqw]">
            <span className="text-steel">Phone</span>
            <span className="font-semibold">212 455 0180</span>
          </p>
        </div>
      </section>
    </div>
  );
}
