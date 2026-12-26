"use client";

import RatingTrendLine, { type RatingMonth } from "./component";

const months: RatingMonth[] = [
  { month: "January", short: "Jan", average: 4.2, count: 18 },
  { month: "February", short: "Feb", average: 4.3, count: 16 },
  { month: "March", short: "Mar", average: 4.1, count: 21 },
  { month: "April", short: "Apr", average: 4.4, count: 24, note: "New menu" },
  { month: "May", short: "May", average: 4.5, count: 22 },
  { month: "June", short: "Jun", average: 4.4, count: 25 },
  { month: "July", short: "Jul", average: 4.6, count: 27 },
  { month: "August", short: "Aug", average: 4.5, count: 23 },
  { month: "September", short: "Sep", average: 4.7, count: 20 },
  { month: "October", short: "Oct", average: 4.6, count: 19 },
  { month: "November", short: "Nov", average: 4.8, count: 17 },
  { month: "December", short: "Dec", average: 4.7, count: 22 },
];

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "19%" }}>
      <RatingTrendLine months={months} defaultActiveMonth={3} />
    </div>
  );
}
