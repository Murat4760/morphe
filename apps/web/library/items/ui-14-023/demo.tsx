"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import NoticeCard from "./component";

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (reduced !== false) return undefined;
    timersRef.current = [window.setTimeout(() => setAccepted(true), 1050)];
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[5%] pb-[21%] pt-[4%] text-ink"
      onPointerDown={stopDemo}
      onKeyDown={stopDemo}
    >
      <div className="w-[86cqw]">
        <NoticeCard
          title="Closed on Monday"
          description="The dining room is closed on Monday 5 January. Dinner bookings resume on Tuesday at 17:00."
          acceptText="I understand"
          acceptedText="Noted"
          accepted={accepted}
          onAcceptedChange={setAccepted}
        />
      </div>
    </div>
  );
}
