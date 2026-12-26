"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import SubstitutionPrompt, { type SubstitutionOption } from "./component";

const options: SubstitutionOption[] = [
  {
    id: "swap",
    label: "Swap: mushroom plate",
    detail: "Same course, ready now",
    totalDelta: 200,
  },
  {
    id: "remove",
    label: "Remove the dish",
    detail: "Taken off the order",
    totalDelta: -1400,
  },
  {
    id: "call",
    label: "Ask for a kitchen call",
    detail: "Choose after speaking",
    totalDelta: 0,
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
  const interruptedRef = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (reduced !== false || interruptedRef.current) return undefined;
    timerRef.current = window.setTimeout(() => setSelected("swap"), 850);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [reduced]);

  const stopDemo = () => {
    interruptedRef.current = true;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  return (
    <div
      ref={rootRef}
      className="h-full w-full overflow-hidden pb-[18%]"
      onKeyDown={stopDemo}
      onPointerDown={stopDemo}
    >
      <SubstitutionPrompt
        dishName="Avocado bowl"
        dishImageSrc="/library/samples/08.webp"
        dishImageAlt="Salad bowl with avocado and chickpeas"
        orderTotal={4200}
        options={options}
        selectedOption={selected}
        onSelectedOptionChange={setSelected}
      />
    </div>
  );
}
