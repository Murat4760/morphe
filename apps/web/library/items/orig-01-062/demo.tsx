"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import PastEventsStrip, { type PastEvent } from "./component";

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

const events: PastEvent[] = [
  {
    type: "Company dinner",
    month: "March",
    headcount: 18,
    quote: "The set menu kept the evening simple.",
    imageSrc: "/library/samples/06.webp",
    imageAlt: "Dining room at night",
  },
  {
    type: "Engagement brunch",
    month: "April",
    headcount: 26,
    quote: "Everyone could share without ordering twice.",
    imageSrc: "/library/samples/01.webp",
    imageAlt: "A table of mezze, bread and stew",
  },
  {
    type: "Team lunch",
    month: "May",
    headcount: 14,
    quote: "The food came out together and hot.",
    imageSrc: "/library/samples/03.webp",
    imageAlt: "Adana kebab with rice",
  },
  {
    type: "Birthday supper",
    month: "June",
    headcount: 12,
    quote: "The room felt private without feeling closed in.",
    imageSrc: "/library/samples/12.webp",
    imageAlt: "Sliced steak with asparagus",
  },
  {
    type: "Family table",
    month: "September",
    headcount: 10,
    quote: "The pacing gave everyone time to talk.",
    imageSrc: "/library/samples/02.webp",
    imageAlt: "Baked fish with lemon and tomato",
  },
];

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedFrame = useStandaloneReducedMotion(rootRef);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedFrame !== false) return undefined;
    const timer = window.setTimeout(() => setIndex(1), 800);
    return () => window.clearTimeout(timer);
  }, [reducedFrame]);

  return (
    <div ref={rootRef} className="h-full w-full overflow-hidden pb-[18%]">
      <PastEventsStrip events={events} index={index} onIndexChange={setIndex} />
    </div>
  );
}
