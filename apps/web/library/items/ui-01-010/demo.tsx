"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { TransitionPanel } from "./component";

const plates = [
  ["08", "Chickpea salad", "With avocado", "$12"],
  ["02", "Baked fish", "Lemon and tomato", "$19"],
  ["03", "Lamb kebab", "Rice and peppers", "$16"],
];

export default function Demo() {
  const reduce = useReducedMotion();
  const [selection, setSelection] = useState<{ index: number; direction: number }>();
  const index = selection?.index ?? 0;

  useEffect(() => {
    if (reduce || selection) return;
    const timer = window.setTimeout(() => setSelection({ index: 1, direction: 1 }), 900);
    return () => window.clearTimeout(timer);
  }, [selection, reduce]);

  function move(direction: number) {
    setSelection({ index: (index + direction + plates.length) % plates.length, direction });
  }

  return (
    <div className="@container flex h-full w-full items-center justify-center bg-paper pb-14 text-ink">
      <div className="w-[88%] max-w-xl pb-[1.5cqw]">
        <div className="mb-[3cqw] flex items-center gap-[2cqw]">
          <p className="display mr-auto text-[clamp(17px,6cqw,38px)]">Today&apos;s plates</p>
          <button type="button" aria-label="Previous plate" className="size-[12cqw] max-h-14 max-w-14 cursor-pointer rounded-full border-2 p-[1.5cqw] hover:bg-plate" onClick={() => move(-1)}>
            <ArrowLeft className="size-full" />
          </button>
          <button type="button" aria-label="Next plate" className="size-[12cqw] max-h-14 max-w-14 cursor-pointer rounded-full border-2 bg-ink p-[1.5cqw] text-white hover:bg-steel" onClick={() => move(1)}>
            <ArrowRight className="size-full" />
          </button>
        </div>
        <span className="sr-only" aria-live="polite">{plates[index].slice(1).join(", ")}</span>
        <TransitionPanel
          className="shelf overflow-hidden"
          activeIndex={index}
          custom={selection?.direction ?? 1}
          transition={{ duration: reduce ? 0 : 0.28, ease: "easeInOut" }}
          variants={{
            enter: (direction: number) => ({ x: `${direction * 100}%` }),
            center: { x: 0 },
            exit: (direction: number) => ({ x: `${direction * -100}%` }),
          }}
        >
          {plates.map(([photo, dish, note, price]) => (
            <div key={dish} className="flex h-[32cqw] max-h-52 items-center gap-[4cqw]">
              <div
                className="h-full w-[34%] shrink-0 bg-cover bg-center"
                style={{ backgroundImage: `url(/library/samples/${photo}.webp)` }}
              />
              <div className="leading-tight">
                <p className="text-[clamp(17px,6cqw,36px)] font-semibold">{dish}</p>
                <p className="text-[clamp(14px,4.5cqw,26px)] text-steel">{note}</p>
                <p className="mt-[2cqw] font-mono text-[clamp(15px,5cqw,28px)] font-semibold">{price}</p>
              </div>
            </div>
          ))}
        </TransitionPanel>
      </div>
    </div>
  );
}
