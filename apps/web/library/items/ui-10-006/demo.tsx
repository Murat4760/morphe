"use client";

import { Minus, Plus } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Expandable, ExpandableCard, ExpandableContent, ExpandableTrigger } from "./component";

export default function Demo() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<boolean>();
  const expanded = open ?? Boolean(reduce);

  useEffect(() => {
    if (reduce || open !== undefined) return;
    const timer = window.setTimeout(() => setOpen(true), 750);
    return () => window.clearTimeout(timer);
  }, [open, reduce]);

  return (
    <div className="flex h-full w-full items-center justify-center bg-ink pb-14 text-ink">
      <Expandable
        className="w-[94%] max-w-2xl"
        expanded={expanded}
        onToggle={() => setOpen(!expanded)}
        transitionDuration={reduce ? 0 : 0.24}
      >
        <ExpandableCard collapsedSize={{}} expandedSize={{}} className="cursor-default">
          <ExpandableTrigger
            aria-label="Tea for two, $12"
            aria-expanded={expanded}
            className="flex items-center gap-[4cqw] rounded-plate focus-visible:-outline-offset-[3px]!"
          >
            <div
              className="size-[19cqw] max-h-28 max-w-28 shrink-0 rounded-plate bg-cover bg-center"
              style={{ backgroundImage: "url('/library/samples/05.webp')" }}
            />
            <div>
              <p className="display text-[clamp(17px,6.4cqw,36px)]">Tea for two</p>
              <p className="mt-[1cqw] font-mono text-[clamp(15px,5cqw,28px)] leading-tight text-steel">$12</p>
            </div>
            <span className="ml-auto size-[11cqw] max-h-14 max-w-14 rounded-full bg-plate p-[2cqw]" aria-hidden>
              {expanded ? <Minus className="size-full" /> : <Plus className="size-full" />}
            </span>
          </ExpandableTrigger>
          <ExpandableContent preset="fade">
            <p className="mt-[3cqw] border-t border-rail pt-[3cqw] text-[clamp(14px,5.2cqw,30px)] leading-tight">
              Two glasses of tea and four pieces of pistachio baklava.
            </p>
          </ExpandableContent>
        </ExpandableCard>
      </Expandable>
    </div>
  );
}
