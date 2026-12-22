"use client";

import { useEffect, useRef, useState } from "react";
import HelpfulRating from "./component";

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

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useStandaloneReducedMotion(rootRef);

  if (reduced === null) return <div className="h-full w-full bg-paper" />;

  return (
    <div ref={rootRef} className="@container h-full w-full overflow-hidden bg-paper text-ink">
      <div className="flex h-full w-full items-center justify-center px-[4cqw] pb-[18cqw]">
      <div className="w-[86cqw] origin-center scale-90">
        <HelpfulRating
          question="How was dinner tonight?"
          defaultValue={4}
          className="w-full max-w-none border-rail bg-white p-[4cqw] text-ink"
        />
      </div>
      </div>
    </div>
  );
}
