"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import AppointmentPicker, { type AppointmentSlot } from "./component";

const stageWidth = 500;
const stageHeight = 275;

function Stage({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const update = () => setScale(Math.max(0.1, el.clientWidth / stageWidth));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <div className="absolute left-0 top-0" style={{ width: stageWidth, height: stageHeight, zoom: scale }}>
        {children}
      </div>
    </div>
  );
}

const lunchSlots: AppointmentSlot[] = [
  { time: "12:00", available: true },
  { time: "12:30", available: false },
  { time: "13:00", available: true },
  { time: "13:30", available: true },
];

export default function Demo() {
  return (
    <Stage>
      <style>{`
        .appointment-demo [data-slot-group] button { height: 40px; font-size: 20px; }
        .appointment-demo [data-slot-group] button span:first-child { letter-spacing: 0; }
        .appointment-demo .rdp-month_caption { height: 34px; margin-bottom: 2px; }
        .appointment-demo .rdp-day, .appointment-demo .rdp-day_button, .appointment-demo .rdp-weekday { width: 38px; height: 38px; }
        .appointment-demo .rdp-day_button { font-size: 22px; }
        .appointment-demo .rdp-weekday { font-size: 15px; }
        .appointment-demo .rdp-caption_label { font-size: 22px; }
        .appointment-demo [data-slot-label] { font-size: 20px; line-height: 1.1; white-space: normal; }
        .appointment-demo > div { flex-direction: row !important; }
        .appointment-demo > div > div:last-child { width: 176px !important; height: auto !important; }
        .appointment-demo > div > div:last-child > div { border-top: 0 !important; border-left: 1px solid var(--color-rail) !important; }
      `}</style>
      <div className="flex h-full items-center justify-center pt-[4px]">
        <AppointmentPicker
          className="appointment-demo border-rail bg-white shadow-none"
          initialDate={new Date(2027, 1, 12)}
          slotLabel="Lunch"
          slots={lunchSlots}
        />
      </div>
    </Stage>
  );
}
