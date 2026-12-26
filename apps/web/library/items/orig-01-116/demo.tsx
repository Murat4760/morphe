"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import RegularNightsGrid, { type RegularNight } from "./component";

const events: RegularNight[] = [
  {
    id: "quiz",
    title: "Tuesday quiz night",
    shortTitle: "Quiz",
    day: 1,
    startMinutes: 19 * 60 + 30,
    endMinutes: 21 * 60 + 30,
    price: "£4 a person",
    booking: "Book a table",
    detail: "Teams of up to six, with supper served before the first round.",
    href: "tel:02079460018",
    actionLabel: "Call to book",
  },
  {
    id: "music",
    title: "Thursday live music",
    shortTitle: "Music",
    day: 3,
    startMinutes: 20 * 60,
    endMinutes: 22 * 60,
    price: "£6 a person",
    booking: "Booking needed",
    detail: "Two quiet sets at table volume; dinner service runs as usual.",
    href: "tel:02079460018",
    actionLabel: "Call to book",
  },
  {
    id: "late",
    title: "Friday late kitchen",
    shortTitle: "Late",
    day: 4,
    startMinutes: 21 * 60,
    endMinutes: 23 * 60,
    price: "£5 deposit",
    booking: "Deposit off the bill",
    detail: "The full menu runs late, with a deposit held for booked tables.",
    href: "tel:02079460018",
    actionLabel: "Call to book",
  },
];

function usePreviewReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  const reduced = usePreviewReducedMotion(rootRef);
  const [selected, setSelected] = useState("quiz");

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!interacted.current) setSelected("music");
    }, 720);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const stopDemo = () => {
    interacted.current = true;
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full"
      style={{ boxSizing: "border-box", paddingBottom: "18%" }}
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <RegularNightsGrid
        events={events}
        weekStartMinute={18 * 60}
        weekEndMinute={24 * 60}
        selectedId={selected}
        onSelect={(id) => {
          interacted.current = true;
          setSelected(id);
        }}
      />
    </div>
  );
}
