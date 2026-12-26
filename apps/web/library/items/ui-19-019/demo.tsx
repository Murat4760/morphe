"use client";

import { Time } from "@internationalized/date";
import { useEffect, useRef, useState, type RefObject } from "react";
import TypedTimeField from "./component";

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(query.matches && !rootRef.current?.closest("[data-preview-item]"));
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
  const interruptedRef = useRef(false);
  const [time, setTime] = useState<Time | null>(new Time(19, 0));

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!interruptedRef.current) setTime(new Time(23, 15));
      }, 900),
      window.setTimeout(() => {
        if (!interruptedRef.current) setTime(new Time(18, 30));
      }, 3900),
    ];
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [reduced]);

  const interrupt = () => {
    interruptedRef.current = true;
  };

  return (
    <div
      className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper pb-[18%] text-ink"
      onKeyDownCapture={interrupt}
      onPointerDownCapture={interrupt}
      ref={rootRef}
    >
      <div className="shelf w-[84cqw] p-[4cqw]">
        <TypedTimeField
          onChange={(next) => {
            interruptedRef.current = true;
            setTime(next);
          }}
          value={time}
        />
      </div>
    </div>
  );
}
