"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import DishWordGlossary, { type DishGlossaryTerm } from "./component";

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

const terms: DishGlossaryTerm[] = [
  {
    id: "sucuk",
    term: "sucuk",
    pronunciation: "soo-jook",
    definition: "spiced beef sausage, sliced and crisped",
  },
  {
    id: "tulum",
    term: "tulum",
    pronunciation: "too-loom",
    definition: "firm salty cheese with a sharp finish",
  },
];

const copy = "The breakfast plate pairs sucuk with eggs, then adds tulum, olives and warm bread.";

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [activeTerm, setActiveTerm] = useState<string | null>(null);
  const interacted = useRef(false);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timers = [
      window.setTimeout(() => {
        if (!interacted.current) setActiveTerm("sucuk");
      }, 480),
      window.setTimeout(() => {
        if (!interacted.current) setActiveTerm("tulum");
      }, 2750),
      window.setTimeout(() => {
        if (!interacted.current) setActiveTerm("sucuk");
      }, 5050),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reducedFrame]);

  const changeActiveTerm = (termId: string | null) => {
    interacted.current = true;
    setActiveTerm(termId);
  };

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-start justify-center px-[3%] pt-[3.5%]">
        <section className="shelf w-[94cqw] p-[2.4cqw] text-[4cqw]" aria-label="Breakfast menu notes">
          <div className="flex items-baseline justify-between gap-[2cqw]">
            <h2 className="display text-[5.2cqw] leading-none">Breakfast plate</h2>
            <p className="font-mono text-[3.1cqw] font-semibold uppercase leading-none tracking-[0.06em] text-steel">
              Menu notes
            </p>
          </div>
          <div className="mt-[1.4cqw]">
            <DishWordGlossary
              text={copy}
              terms={terms}
              activeTermId={activeTerm}
              onActiveTermChange={changeActiveTerm}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
