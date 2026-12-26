"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import TableTentCard, { type TableTentFaces } from "./component";

const faces: TableTentFaces = [
  {
    id: "specials",
    kicker: "Today",
    title: "Specials",
    lines: ["Leek soup £6", "Baked fish £14"],
    foot: "Kitchen 12:00-15:00",
  },
  {
    id: "drinks",
    kicker: "Cold and hot",
    title: "Drinks",
    lines: ["Lemonade £4", "Coffee £3"],
    foot: "Bar 12:00-22:00",
  },
  {
    id: "wifi",
    kicker: "For guests",
    title: "Wi-Fi",
    lines: ["Network: Guest", "Code: table26"],
    foot: "Service till 22:00",
  },
];

function useStandaloneReducedMotion(rootRef: RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(Boolean(query.matches && !rootRef.current?.closest("[data-preview-item]")));
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [rootRef]);

  return reduced;
}

export default function Demo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  const reduced = useStandaloneReducedMotion(rootRef);
  const [activeFace, setActiveFace] = useState(0);

  useEffect(() => {
    if (reduced !== false) return undefined;
    const timer = window.setTimeout(() => {
      if (!interacted.current) setActiveFace(1);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const handleFaceChange = (index: number) => {
    interacted.current = true;
    setActiveFace(index);
  };

  return (
    <div ref={rootRef} className="h-full w-full" style={{ boxSizing: "border-box", paddingBottom: "19%" }}>
      <TableTentCard faces={faces} activeFace={activeFace} onFaceChange={handleFaceChange} />
    </div>
  );
}
