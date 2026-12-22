"use client";

import TimeAwareMenuSections from "./component";

const sections = [
  {
    id: "breakfast",
    title: "Breakfast",
    start: "08:00",
    end: "12:00",
    items: [
      { name: "Eggs on toast", detail: "(egg, wheat)", price: "£8.50" },
      { name: "Yogurt and fruit", detail: "(milk, nuts)", price: "£6.50" },
    ],
  },
  {
    id: "lunch",
    title: "Lunch",
    start: "12:00",
    end: "15:00",
    items: [
      { name: "Tomato soup", detail: "(milk)", price: "£7.00" },
      { name: "Chicken salad", detail: "(mustard)", price: "£11.50" },
    ],
  },
];

const sampleTime = new Date("2026-12-22T13:20:00+03:00");

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[3%] text-ink">
      <div className="w-[94cqw] text-[4cqw]">
        <TimeAwareMenuSections title="Menu" sections={sections} time={sampleTime} timeZone="Europe/Istanbul" />
      </div>
    </div>
  );
}
