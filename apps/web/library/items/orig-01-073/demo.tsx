"use client";

import GroupedServiceHours, { type ServiceDay, type ServiceHours } from "./component";

const week = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

function daysFor(
  weekdaySpans: ServiceDay["spans"],
  weekendSpans: ServiceDay["spans"],
  sundaySpans: ServiceDay["spans"] = weekendSpans,
): ServiceDay[] {
  return week.map((day) => ({
    day,
    spans: day === "sun" ? sundaySpans : day === "fri" || day === "sat" ? weekendSpans : weekdaySpans,
  }));
}

const services: ServiceHours[] = [
  {
    id: "kitchen",
    label: "Kitchen",
    days: daysFor(
      [
        { open: "12:00", close: "15:00" },
        { open: "18:00", close: "22:00" },
      ],
      [
        { open: "12:00", close: "15:00" },
        { open: "18:00", close: "22:00" },
      ],
      [{ open: "12:00", close: "16:00" }],
    ),
  },
  {
    id: "bar",
    label: "Bar",
    days: week.map((day) => ({
      day,
      spans: day === "fri" || day === "sat" || day === "sun"
        ? [{ open: "12:00", close: "00:00" }]
        : [{ open: "12:00", close: "23:00" }],
    })),
  },
  {
    id: "takeaway",
    label: "Takeaway",
    days: daysFor(
      [{ open: "12:00", close: "21:00" }],
      [{ open: "12:00", close: "21:00" }],
      [],
    ),
  },
];

const sampleToday = new Date("2026-12-25T12:00:00Z");

export default function Demo() {
  return (
    <div className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "20%" }}>
      <GroupedServiceHours services={services} today={sampleToday} timeZone="UTC" />
    </div>
  );
}
