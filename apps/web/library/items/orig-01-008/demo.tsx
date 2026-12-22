"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import ArrivalModeTabs from "./component";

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

const modes = [
  {
    id: "walk",
    label: "Walk",
    time: "6 min",
    landmark: "from the nearest tram stop",
    instruction: "Cross at the lights, then take the side street to the blue awning.",
  },
  {
    id: "metro",
    label: "Metro",
    time: "9 min",
    landmark: "from the central metro exit",
    instruction: "Use the north exit, walk one block downhill and turn right.",
  },
  {
    id: "ferry",
    label: "Ferry",
    time: "12 min",
    landmark: "from the pier",
    instruction: "Leave by the east gate and follow the waterfront lane inland.",
  },
  {
    id: "car",
    label: "Car",
    time: "8 min",
    landmark: "from the ring road exit",
    instruction: "Turn into the service lane and continue to the end.",
    parking: "Use the small public car park behind the row of shops.",
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);

  return (
    <div ref={rootRef} className="h-full w-full">
      <ArrivalModeTabs modes={modes} autoDemo={reducedFrame === false} />
    </div>
  );
}
