"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import LeadTimePlanner, { type LeadTimeItem } from "./component";

const items: LeadTimeItem[] = [
  { id: "large-cake", name: "Large cake", leadDays: 14 },
  { id: "trays", name: "Trays", leadDays: 2 },
  { id: "bread", name: "Bread", leadDays: 1 },
];

const eventChoices = ["2026-01-24", "2026-01-17", "2026-01-10"];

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
  const demoTimers = useRef<number[]>([]);
  const reduced = usePreviewReducedMotion(rootRef);
  const [eventDate, setEventDate] = useState(eventChoices[0]);

  const advance = useCallback(() => {
    if (interacted.current) return;
    setEventDate((current) => {
      const index = eventChoices.indexOf(current);
      return eventChoices[(index + 1 + eventChoices.length) % eventChoices.length];
    });
  }, []);

  const clearDemoTimers = useCallback(() => {
    for (const timer of demoTimers.current) window.clearTimeout(timer);
    demoTimers.current = [];
  }, []);

  useEffect(() => {
    if (reduced !== false) return undefined;
    demoTimers.current = [
      window.setTimeout(advance, 2200),
      window.setTimeout(advance, 3900),
    ];
    return clearDemoTimers;
  }, [advance, clearDemoTimers, reduced]);

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "18%" }}>
      <LeadTimePlanner
        items={items}
        todayIso="2026-01-06"
        closedWeekdays={[1]}
        eventDateIso={eventDate}
        onEventDateChange={(nextDate) => {
          interacted.current = true;
          clearDemoTimers();
          setEventDate(nextDate);
        }}
      />
    </div>
  );
}
