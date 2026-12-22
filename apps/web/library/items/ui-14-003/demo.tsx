"use client";

import CalendarEvent, { type CalendarEventItem } from "./component";

const events: CalendarEventItem[] = [
  { title: "Lunch service", time: "12:00 – 15:00", variant: "amber" },
  { title: "Bread class", time: "16:00 – 17:00", variant: "cyan" },
  { title: "Chef’s counter", time: "19:30 – 21:00", variant: "rose" },
];

export default function Demo() {
  return (
    <div className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper text-ink">
      <style>{`
        .calendar-demo-card {
          width: 52cqw !important;
          height: 52cqw !important;
          padding: 3.2cqw !important;
          border-radius: 5cqw !important;
        }
        .calendar-demo-card > div:first-child {
          gap: 1.4cqw !important;
        }
        .calendar-demo-card > div:first-child p:first-child {
          font-size: 3.6cqw !important;
        }
        .calendar-demo-card > div:first-child p:last-child {
          font-size: 5.2cqw !important;
        }
        .calendar-demo-card ul {
          margin-top: 2.2cqw !important;
          gap: 1.2cqw !important;
        }
        .calendar-demo-card ul li {
          gap: 1.5cqw !important;
          border-radius: 2.5cqw !important;
          padding: 1.5cqw 1.8cqw !important;
        }
        .calendar-demo-card ul li > span {
          width: 1.8cqw !important;
          height: 1.8cqw !important;
          margin-top: 1cqw !important;
        }
        .calendar-demo-card ul li p:first-child {
          font-size: 3.7cqw !important;
        }
        .calendar-demo-card ul li p:last-child {
          font-size: 3.2cqw !important;
        }
        .calendar-demo-card [class*="mt-auto"] {
          height: 6.5cqw !important;
          border-radius: 2.5cqw !important;
          padding-inline: 1.8cqw !important;
        }
        .calendar-demo-card [class*="mt-auto"] p {
          font-size: 3.2cqw !important;
        }
      `}</style>
      <div className="pt-[1cqw]">
        <CalendarEvent
          className="calendar-demo-card"
          date={new Date(2026, 11, 18)}
          events={events}
          maxVisible={2}
        />
      </div>
    </div>
  );
}
