"use client";

import SeasonOpenStrip, { type SeasonMonth } from "./component";

const months: SeasonMonth[] = [
  { name: "January", short: "Jan", state: "closed" },
  { name: "February", short: "Feb", state: "closed" },
  { name: "March", short: "Mar", state: "short" },
  { name: "April", short: "Apr", state: "open" },
  { name: "May", short: "May", state: "open" },
  { name: "June", short: "Jun", state: "open" },
  { name: "July", short: "Jul", state: "open" },
  { name: "August", short: "Aug", state: "open" },
  { name: "September", short: "Sep", state: "open" },
  { name: "October", short: "Oct", state: "short" },
  { name: "November", short: "Nov", state: "short" },
  { name: "December", short: "Dec", state: "closed" },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "19%" }}>
      <SeasonOpenStrip
        months={months}
        currentMonth={11}
        currentDay={25}
        currentYear={2026}
        sentence="Open daily again from 1 April."
        detail="April to September · 12:00-22:30 · 020 7946 0018"
      />
    </div>
  );
}
