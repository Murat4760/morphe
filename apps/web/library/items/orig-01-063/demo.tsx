"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import BakeTimesRail, { type BakeBatch } from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reducedFrame, setReducedFrame] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedFrame(query.matches && !rootRef.current?.closest("[data-preview-item]"));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reducedFrame;
}

const batches: BakeBatch[] = [
  { time: "07:00", label: "bread" },
  { time: "10:30", label: "simit" },
  { time: "15:00", label: "pastries" },
];

const startTime = new Date(2026, 0, 21, 10, 4);
const endTime = new Date(2026, 0, 21, 10, 18);

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [round, setRound] = useState(0);
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const arriveTimer = window.setTimeout(() => setArrived(true), 700);
    const restartTimer = window.setTimeout(() => {
      setArrived(false);
      setRound((current) => current + 1);
    }, 3200);
    return () => {
      window.clearTimeout(arriveTimer);
      window.clearTimeout(restartTimer);
    };
  }, [reducedFrame, round]);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden pb-[18%]">
      <BakeTimesRail key={round} batches={batches} now={arrived ? endTime : startTime} />
    </div>
  );
}
