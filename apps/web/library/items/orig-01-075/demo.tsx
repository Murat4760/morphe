"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import SentenceBookingForm, { type SentenceBooking } from "./component";

const initialBooking: SentenceBooking = {
  party: "2",
  day: "Friday",
  time: "20:00",
  area: "inside",
};

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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
  const reduced = useStandaloneReducedMotion(rootRef);
  const [booking, setBooking] = useState(initialBooking);
  const userChanged = useRef(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!userChanged.current) {
        setBooking((current) => ({ ...current, party: "4", day: "Saturday", time: "19:30" }));
      }
    }, 620);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const changeBooking = (nextBooking: SentenceBooking) => {
    userChanged.current = true;
    setBooking(nextBooking);
  };

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="box-border flex h-full w-full items-center justify-center px-[2%] pt-[2%] pb-[20%]">
        <div className="w-full max-w-[92cqw]">
          <SentenceBookingForm value={booking} onChange={changeBooking} />
        </div>
      </div>
    </div>
  );
}
