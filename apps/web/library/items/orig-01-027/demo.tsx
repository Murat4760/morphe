"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import HoursAwareContactSwitch from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const windows = [
  { day: 2, start: "10:00", end: "18:00" },
  { day: 3, start: "10:00", end: "18:00" },
  { day: 4, start: "10:00", end: "18:00" },
  { day: 5, start: "10:00", end: "18:00" },
  { day: 6, start: "10:00", end: "18:00" },
  { day: 0, start: "12:00", end: "17:00" },
];

const openTime = new Date("2026-12-22T12:20:00+03:00");
const closedTime = new Date("2026-12-22T21:30:00+03:00");

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [sampleTime, setSampleTime] = useState(openTime);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => setSampleTime(closedTime), 850);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [reduced]);

  const stopAutoDemo = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[3%] text-ink"
      onKeyDown={stopAutoDemo}
      onPointerDown={stopAutoDemo}
    >
      <div className="w-[94cqw] text-[4cqw]">
        <HoursAwareContactSwitch
          title="Contact hours"
          windows={windows}
          time={sampleTime}
          timeZone="Europe/Istanbul"
          timeZoneLabel="restaurant time"
          phoneNumber="020 7946 0018"
          callHref="tel:+442079460018"
          messageHref="#message"
        />
      </div>
    </div>
  );
}
