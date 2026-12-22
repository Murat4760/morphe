"use client";

import QuietHoursChart, { type QuietHoursDay } from "./component";

const days: QuietHoursDay[] = [
  {
    id: "tuesday",
    label: "Tuesday",
    hours: [
      { time: "12:00", level: 72 },
      { time: "13:00", level: 58 },
      { time: "15:00", level: 22 },
      { time: "17:00", level: 46 },
      { time: "18:00", level: 82 },
    ],
  },
  {
    id: "thursday",
    label: "Thursday",
    hours: [
      { time: "12:00", level: 68 },
      { time: "13:00", level: 62 },
      { time: "15:00", level: 30 },
      { time: "17:00", level: 54 },
      { time: "18:00", level: 86 },
    ],
  },
  {
    id: "saturday",
    label: "Saturday",
    hours: [
      { time: "12:00", level: 84 },
      { time: "13:00", level: 78 },
      { time: "15:00", level: 44 },
      { time: "17:00", level: 66 },
      { time: "18:00", level: 92 },
    ],
  },
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2.5%] text-ink">
      <section className="shelf w-[94cqw] p-[1.7cqw] text-[clamp(11px,3.8cqw,22px)]" aria-label="Quiet hours chart demo">
        <QuietHoursChart days={days} defaultDayId="tuesday" defaultSelectedTime="15:00" />
      </section>
    </div>
  );
}
