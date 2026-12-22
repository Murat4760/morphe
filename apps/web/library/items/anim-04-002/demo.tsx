"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, CalendarClock, Contact, Mail, Phone } from "./component";

const actions = [
  { key: "book", label: "Book a table", detail: "Tonight 19:30", Icon: CalendarCheck },
  { key: "hours", label: "Opening hours", detail: "12:00 to 23:00", Icon: CalendarClock },
  { key: "phone", label: "000 000 0000", detail: "Dining room", Icon: Phone },
  { key: "mail", label: "Write to us", detail: "Replies daily", Icon: Mail },
  { key: "contact", label: "Private dining", detail: "Ask the host", Icon: Contact, wide: true },
];

export default function Demo() {
  const [selected, setSelected] = useState("book");
  const [demoStep, setDemoStep] = useState(0);

  useEffect(() => {
    if (demoStep >= actions.length) return undefined;
    const timer = window.setTimeout(() => setDemoStep((step) => step + 1), 800);
    return () => window.clearTimeout(timer);
  }, [demoStep]);

  return (
    <div className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="px-[3.5cqw] pt-[2.5cqw]">
        <section className="shelf mx-auto flex h-[52cqw] w-[93cqw] flex-col p-[3cqw]" aria-labelledby="booking-contact-title">
          <p id="booking-contact-title" className="text-[5cqw] font-semibold leading-none">Book or ask</p>
          <div className="mt-[2.4cqw] grid flex-1 grid-cols-2 content-start gap-[1.8cqw]">
            {actions.map(({ key, label, detail, Icon }, index) => {
              const active = selected === key;
              const demonstrating = demoStep === index ? { animate: true } : {};
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelected(key)}
                  className={`flex min-h-[10.2cqw] touch-manipulation items-center gap-[1.8cqw] rounded-[2cqw] border px-[1.8cqw] py-[1.2cqw] text-left transition-colors duration-150 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    active ? "border-ink bg-accent" : "border-rail bg-white"
                  } ${key === "contact" ? "col-span-2 min-h-[8.8cqw]" : ""}`}
                >
                  <Icon {...demonstrating} size="7cqw" className="shrink-0" />
                  <span className="min-w-0">
                    <span className="block truncate text-[4.4cqw] font-semibold leading-[1.1]">{label}</span>
                    <span className="mt-[0.5cqw] block truncate text-[3.7cqw] leading-[1.1] text-steel">{detail}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
