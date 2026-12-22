"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { AnimatedBackground } from "./component";

const sizes = [
  ["8 in", "$10"],
  ["12 in", "$15"],
  ["16 in", "$19"],
];

export default function Demo() {
  const reduce = useReducedMotion();
  const [size, setSize] = useState<string | null>(null);
  const selected = size ?? (reduce ? "12 in" : "8 in");

  useEffect(() => {
    if (reduce || size !== null) return;
    const timer = window.setTimeout(() => setSize("12 in"), 850);
    return () => window.clearTimeout(timer);
  }, [size, reduce]);

  return (
    <div className="@container flex h-full w-full items-center justify-center bg-ink pb-14 text-white">
      <div className="w-[86%] max-w-xl">
        <div className="mb-[4cqw] flex items-center gap-[3.5cqw]">
          <div
            className="size-[19cqw] max-h-28 max-w-28 rounded-full bg-cover bg-center"
            style={{ backgroundImage: "url('/library/samples/07.webp')" }}
          />
          <p className="display text-[clamp(18px,6.4cqw,40px)]">Margherita</p>
          <span className="ml-auto font-mono text-[clamp(17px,6cqw,36px)]" aria-live="polite">
            {sizes.find(([label]) => label === selected)?.[1]}
          </span>
        </div>
        <div role="group" aria-label="Pizza size" className="flex rounded-card bg-white p-[1.4cqw] text-ink">
          <AnimatedBackground
            defaultValue={selected}
            onValueChange={setSize}
            className="rounded-plate bg-plate"
            transition={{ duration: reduce ? 0 : 0.28, ease: "easeInOut" }}
          >
            {sizes.map(([label]) => (
              <button
                key={label}
                type="button"
                data-id={label}
                aria-pressed={label === selected}
                className="flex-1 cursor-pointer justify-center rounded-plate py-[2cqw] text-[clamp(16px,5.3cqw,32px)] font-medium aria-pressed:font-bold focus-visible:z-10 focus-visible:-outline-offset-2"
              >
                {label}
              </button>
            ))}
          </AnimatedBackground>
        </div>
      </div>
    </div>
  );
}
