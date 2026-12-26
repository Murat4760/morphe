"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import RunningLateReply from "./component";

function usePreviewAwareReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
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
  const reduced = usePreviewAwareReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="box-border h-full w-full pb-[18%]">
      <RunningLateReply
        bookingTime="19:30"
        partyLabel="two guests"
        holdMinutes={15}
        nextAvailableTime="20:15"
        autoDemo={reduced === false}
      />
    </div>
  );
}
