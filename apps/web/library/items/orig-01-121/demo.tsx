"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import FeltLetterBoard from "./component";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useIsomorphicLayoutEffect(() => {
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
  const reduced = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden bg-paper text-ink">
      <div className="box-border h-full w-full p-[2%] pb-[20%]">
        {reduced !== null && (
          <FeltLetterBoard
            lineLength={12}
            reducedMotion={reduced}
            text="TODAY’S MENU SOUP AT NOON FRESH BREAD"
          />
        )}
      </div>
    </div>
  );
}
