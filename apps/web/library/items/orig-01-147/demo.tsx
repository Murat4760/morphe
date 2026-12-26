"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import RsvpCounter, { type RsvpGuest, type RsvpStatus } from "./component";

const guestNames = ["Ada", "Ben", "Cleo", "Dev", "Elin", "Finn", "Gia", "Hugo"];

const initialGuests: RsvpGuest[] = guestNames.map((label, index) => ({
  id: `guest-${index + 1}`,
  label,
  status: "no-answer",
  plusOne: false,
}));

type MotionMode = "unknown" | "full" | "still";

function usePreviewMotion(rootRef: RefObject<HTMLDivElement | null>): MotionMode {
  const [mode, setMode] = useState<MotionMode>("unknown");

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const inPreview = Boolean(rootRef.current?.closest("[data-preview-item]"));
      setMode(!query.matches || inPreview ? "full" : "still");
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return mode;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionMode = usePreviewMotion(rootRef);
  const [guests, setGuests] = useState<RsvpGuest[]>(initialGuests);
  const interacted = useRef(false);

  const changeStatus = (guestId: string, status: RsvpStatus, automatic = false) => {
    if (!automatic) interacted.current = true;
    setGuests((current) => current.map((guest) => (guest.id === guestId ? { ...guest, status } : guest)));
  };

  const changePlusOne = (guestId: string, plusOne: boolean, automatic = false) => {
    if (!automatic) interacted.current = true;
    setGuests((current) => current.map((guest) => (guest.id === guestId ? { ...guest, plusOne } : guest)));
  };

  useEffect(() => {
    if (motionMode !== "full") return undefined;
    const run = (delay: number, action: () => void) =>
      window.setTimeout(() => {
        if (!interacted.current) action();
      }, delay);
    const timers = [
      run(360, () => changeStatus("guest-1", "coming", true)),
      run(680, () => changePlusOne("guest-1", true, true)),
      run(980, () => changeStatus("guest-2", "not-coming", true)),
      run(1280, () => changeStatus("guest-3", "coming", true)),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [motionMode]);

  return (
    <div ref={rootRef} className="h-full w-full pb-14">
      <RsvpCounter
        guests={guests}
        capacity={10}
        deadline="Friday at 18:00"
        onStatusChange={(guestId, status) => changeStatus(guestId, status)}
        onPlusOneChange={(guestId, plusOne) => changePlusOne(guestId, plusOne)}
      />
    </div>
  );
}
