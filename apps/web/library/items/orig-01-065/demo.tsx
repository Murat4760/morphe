"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import MarginNoteStory, { type MarginNote, type MarginNotePart } from "./component";

const parts: MarginNotePart[] = [
  { text: "The bread is mixed after lunch and rests overnight.", note: "slow" },
  { text: " In the morning it is shaped by hand, then baked for supper.", note: "wheat" },
  { text: " The first slices come to the table with whipped butter.", note: "service" },
];

const notes: MarginNote[] = [
  {
    id: "slow",
    label: "Slow ferment",
    text: "A 48 hour rest gives the sample loaf its mild tang.",
  },
  {
    id: "wheat",
    label: "Wheat",
    text: "Contains wheat. Staff can explain the ingredients.",
  },
  {
    id: "service",
    label: "Service time",
    text: "Warm slices are planned for 18:00 while the batch lasts.",
  },
];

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
  const timerRef = useRef<number | null>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [activeNote, setActiveNote] = useState<string | null>("slow");

  useEffect(() => {
    if (reduced !== false) return undefined;
    timerRef.current = window.setTimeout(() => setActiveNote("wheat"), 1050);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [reduced]);

  const stopDemo = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  return (
    <div
      ref={rootRef}
      className="@container flex h-full w-full items-start justify-center overflow-hidden bg-paper px-[3%] pt-[2.5%] text-ink"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <div className="shelf w-[94cqw] p-[2.2cqw] text-[3.55cqw]">
        <MarginNoteStory
          eyebrow="Bread notes"
          title="Why the first plate takes two days"
          parts={parts}
          notes={notes}
          activeNote={activeNote}
          onActiveNoteChange={setActiveNote}
        />
      </div>
    </div>
  );
}
