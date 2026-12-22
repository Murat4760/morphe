"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import NativeDishSuggestions from "./component";

const dishes = [
  { value: "Baked sea bass", label: "fish, lemon and herbs" },
  { value: "Herb rice salad", label: "vegan, rice and cucumber" },
  { value: "Wood-fired chicken", label: "rice, garlic and lemon" },
  { value: "Pistachio baklava", label: "nuts, gluten and honey" },
] as const;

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
  const timersRef = useRef<number[]>([]);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [value, setValue] = useState("Baked sea bass");

  useEffect(() => {
    if (reduced === null || reduced) return undefined;

    const steps: Array<[number, string]> = [
      [80, ""],
      [280, "B"],
      [520, "Ba"],
      [760, "Baked"],
      [1020, "Baked sea"],
      [1320, "Baked sea bass"],
    ];
    timersRef.current = steps.map(([delay, text]) => window.setTimeout(() => setValue(text), delay));
    return () => {
      for (const timer of timersRef.current) window.clearTimeout(timer);
      timersRef.current = [];
    };
  }, [reduced]);

  const stopDemo = () => {
    for (const timer of timersRef.current) window.clearTimeout(timer);
    timersRef.current = [];
  };

  const selected = dishes.find((dish) => dish.value === value);

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink" onKeyDown={stopDemo} onPointerDown={stopDemo}>
      <style>{`
        .dish-suggestions-demo label > span {
          display: block;
          font-size: 3.8cqw;
          line-height: 1.15;
          color: var(--color-ink);
        }
        .dish-suggestions-demo input {
          min-height: 15cqw;
          margin-top: 1cqw;
          padding: 1cqw 9cqw 1cqw 3cqw;
          border-width: 1.5px;
          border-radius: 1.6cqw;
          background: var(--color-white);
          color: var(--color-ink);
          font-size: 4.5cqw;
          line-height: 1.2;
        }
        .dish-suggestions-demo input::placeholder {
          color: var(--color-steel);
          opacity: 1;
        }
        .dish-suggestions-demo .relative > span {
          width: 8cqw;
          color: var(--color-steel);
        }
        .dish-suggestions-demo .relative svg {
          width: 4cqw;
          height: 4cqw;
        }
      `}</style>
      <div className="mx-[5cqw] mt-[4cqw]">
        <div className="shelf p-[4cqw]">
          <h2 className="display text-[6.2cqw] leading-none">Pick a main dish</h2>
          <div className="dish-suggestions-demo mt-[2.5cqw]">
            <NativeDishSuggestions
              id="house-dish"
              label="House dish"
              placeholder="Type a dish name…"
              options={dishes}
              value={value}
              onValueChange={setValue}
            />
          </div>
          <p className="mt-[2cqw] min-h-[4cqw] text-[3.7cqw] font-semibold leading-tight text-steel" aria-live="polite">
            {selected ? `${selected.label} · ask about allergens` : "Suggestions open as you type."}
          </p>
        </div>
      </div>
    </div>
  );
}
