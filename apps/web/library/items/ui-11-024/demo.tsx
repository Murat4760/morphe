"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import { AnimatedList } from "./component";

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

const events = [
  ["Table for four", "Booked for 7:30 pm", "bg-plate"],
  ["Lamb flatbread", "Ordered at table 6", "bg-ink"],
  ["Five star review", "Seda, food writer", "bg-plate"],
];

function EventRow([title, detail, dot]: string[]) {
  return (
    <figure key={title} className="shelf flex w-full items-center gap-[3cqw] px-[3.5cqw] py-[1.5cqw]">
      <span aria-hidden className={`size-[6cqw] shrink-0 rounded-full ${dot}`} />
      <div className="min-w-0">
        <figcaption className="truncate text-[4.5cqw] font-semibold leading-tight">{title}</figcaption>
        <p className="truncate text-[4cqw] leading-tight text-steel">{detail}</p>
      </div>
    </figure>
  );
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      {reducedFrame !== null && (
        <div className="h-full w-full px-[6cqw] pt-[2.5cqw]">
          {reducedFrame ? (
            <div className="flex flex-col items-center gap-[1.5cqw]">
              {[...events].reverse().map((event) => EventRow(event))}
            </div>
          ) : (
            <AnimatedList delay={500} className="gap-[1.5cqw]">
              {events.map((event) => EventRow(event))}
            </AnimatedList>
          )}
        </div>
      )}
    </div>
  );
}
