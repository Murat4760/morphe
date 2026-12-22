"use client";

import { Plus } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState, type Key } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./component";

const dishes = [
  ["Pea soup", "$8", "Mint and toasted rye"],
  ["Sea bass", "$21", "Lemon, tomato and dill"],
  ["Pear tart", "$9", "Almonds and vanilla cream"],
];

export default function Demo() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<Key | null>();

  useEffect(() => {
    if (reduce || open !== undefined) return;
    const timer = window.setTimeout(() => setOpen("Sea bass"), 800);
    return () => window.clearTimeout(timer);
  }, [open, reduce]);

  return (
    <div className="@container flex h-full w-full items-center justify-center bg-paper pb-14 text-ink">
      <Accordion
        className="shelf w-[88%] max-w-xl divide-y divide-rail"
        expandedValue={open === undefined ? (reduce ? "Sea bass" : "Pea soup") : open}
        onValueChange={setOpen}
        transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
      >
        {dishes.map(([name, price, description]) => (
          <AccordionItem key={name} value={name}>
            <AccordionTrigger className="flex w-full cursor-pointer items-center gap-[3cqw] px-[4cqw] py-[2.2cqw] text-[clamp(16px,5.4cqw,32px)] leading-tight font-semibold focus-visible:-outline-offset-[3px]!">
              <Plus
                aria-hidden
                className="size-[1.2em] rounded-full bg-paper p-[0.12em] transition-transform group-aria-expanded:rotate-45 group-aria-expanded:bg-plate"
              />
              {name}
              <span className="ml-auto font-mono text-[0.95em]">{price}</span>
            </AccordionTrigger>
            <AccordionContent>
              <p className="pb-[2.5cqw] pl-[14cqw] text-[clamp(14px,4.4cqw,25px)] leading-tight text-steel">
                {description}
              </p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
