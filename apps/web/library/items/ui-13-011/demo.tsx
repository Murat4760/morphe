"use client";

import { useEffect, useRef, useState } from "react";
import SplitShowcase, { type SplitShowcaseItem } from "./component";

function useStandaloneReducedMotion(rootRef: React.RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

const titleClass = "display text-[7cqw] leading-none text-ink";
const noteClass = "max-w-none text-[4cqw] leading-snug text-steel";
const tagClass = "text-[3.6cqw] font-semibold uppercase tracking-[0.12em] text-steel";

const items: SplitShowcaseItem[] = [
  {
    id: "lunch",
    title: <span className={titleClass}>Lunch</span>,
    tag: <span className={tagClass}>12:00 to 14:30</span>,
    description: <span className={noteClass}>Soup, bread and a short set menu</span>,
    href: "#lunch",
    ariaLabel: "Lunch menu",
    className: "bg-white text-ink border-rail",
  },
  {
    id: "dinner",
    title: <span className={titleClass}>Dinner</span>,
    tag: <span className={tagClass}>18:00 to 22:00</span>,
    description: <span className={noteClass}>Wood fired fish, vegetables and wine</span>,
    href: "#dinner",
    ariaLabel: "Dinner menu",
    className: "bg-white text-ink border-rail",
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);
  if (reduced === null) return <div className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="@container flex h-full w-full items-center justify-center overflow-hidden bg-paper px-[4cqw] pb-[18cqw] text-ink [&_a]:rounded-[inherit] [&_a]:focus-visible:ring-2 [&_a]:focus-visible:ring-ink">
      <div className="w-full">
        <p className="mb-[3cqw] text-center font-mono text-[4cqw] font-semibold uppercase tracking-[0.08em] text-steel">
          Lunch or dinner
        </p>
        <SplitShowcase compact items={items} defaultActive={reduced ? null : 0} className="w-full max-w-none" />
      </div>
    </div>
  );
}
