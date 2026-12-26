"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import ParkingCostCompare, { type ParkingChoice } from "./component";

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

const choices: ParkingChoice[] = [
  {
    id: "north",
    name: "North car park",
    walkMinutes: 4,
    closeTime: "23:00",
    rate: { kind: "hourly", firstHour: 3, additionalHour: 2, cap: 8 },
  },
  {
    id: "courtyard",
    name: "Courtyard car park",
    walkMinutes: 7,
    closeTime: "00:30",
    rate: { kind: "flat", price: 4.8 },
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = usePreviewAwareReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="box-border h-full w-full pb-[18%]">
      <ParkingCostCompare choices={choices} autoDemo={reduced === false} />
    </div>
  );
}
